/**
 * Invitation email delivery tracking: Resend webhook (Svix-signed) marks invitations delivered/bounced,
 * notifies the inviter on a bounce, never lets a late "delivered" hide a bounce, and rejects bad signatures.
 * Real API + real PostgreSQL (RLS on).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { createHmac, randomUUID } from 'node:crypto';
import { createTestDatabase, createUser, startApp, type TestApp, type TestUser } from './helpers';
import { verifySvix } from '../src/modules/webhooks';

const DB = 'bc_test_invite_delivery';
const SECRET = 'whsec_' + Buffer.from('test-webhook-signing-secret-32bytes!!').toString('base64');
let su: pg.Client;
let t: TestApp;
let owner: TestUser;
let C: string;
let n = 0;

function sign(body: string, secret = SECRET, ts = Math.floor(Date.now() / 1000)) {
  const id = `msg_${randomUUID()}`;
  const key = Buffer.from(secret.slice(6), 'base64');
  const sig = createHmac('sha256', key).update(`${id}.${ts}.${body}`).digest('base64');
  return { 'svix-id': id, 'svix-timestamp': String(ts), 'svix-signature': `v1,${sig}`, 'content-type': 'application/json' };
}
const hook = (body: object, headers?: Record<string, string>) => {
  const raw = JSON.stringify(body);
  return t.app.inject({ method: 'POST', url: '/api/v1/webhooks/resend', payload: raw, headers: headers ?? sign(raw) });
};
async function invite(email: string) {
  const r = await t.call(owner, 'POST', `/api/v1/companies/${C}/invitations`, { email, fullName: 'New Person', role: 'employee' });
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  return r.body as { id: string; emailStatus: string };
}
const status = async (id: string) => (await su.query(`select email_status from app.invitations where id = $1`, [id])).rows[0].email_status;

beforeAll(async () => {
  su = await createTestDatabase(DB);
  t = await startApp(DB, { RESEND_API_KEY: 're_test_key', RESEND_WEBHOOK_SECRET: SECRET });
  t.services.mailer = { send: async () => ({ id: `email-${++n}`, delivered: true }) };
  owner = await createUser(su, 'own@delivery.ca');
  const c = await t.call(owner, 'POST', '/api/v1/companies', { companyName: 'Delivery Test Co', fullName: 'Olive Owner', timezone: 'America/Edmonton' });
  C = c.body.id;
});
afterAll(async () => {
  await t?.close();
  await su?.end();
});

describe('invitation delivery webhook', () => {
  it('stores the message id and shows the status in the list', async () => {
    const inv = await invite('fine@delivery.ca');
    expect(inv.emailStatus).toBe('sent');
    const id = (await su.query(`select email_message_id from app.invitations where id = $1`, [inv.id])).rows[0].email_message_id;
    expect(id).toMatch(/^email-\d+$/);
    const r = await hook({ type: 'email.delivered', data: { email_id: id } });
    expect(r.statusCode).toBe(204);
    const list = await t.call(owner, 'GET', `/api/v1/companies/${C}/invitations`);
    expect(list.body.items.find((i: { id: string }) => i.id === inv.id).emailStatus).toBe('delivered');
  });

  it('marks a bounce, notifies the inviter, and a late "delivered" does not hide it', async () => {
    const inv = await invite('typo@delivery.ca');
    const id = (await su.query(`select email_message_id from app.invitations where id = $1`, [inv.id])).rows[0].email_message_id;
    expect((await hook({ type: 'email.bounced', data: { email_id: id } })).statusCode).toBe(204);
    expect(await status(inv.id)).toBe('bounced');
    const notes = await su.query(`select type from app.notifications where user_id = $1 and type = 'invite.bounced'`, [owner.id]);
    expect(notes.rowCount).toBe(1);
    // Webhooks can retry: still one notification.
    await hook({ type: 'email.bounced', data: { email_id: id } });
    expect((await su.query(`select 1 from app.notifications where user_id = $1 and type = 'invite.bounced'`, [owner.id])).rowCount).toBe(1);
    await hook({ type: 'email.delivered', data: { email_id: id } });
    expect(await status(inv.id)).toBe('bounced');
  });

  it('marks failed when the email could not be sent', async () => {
    t.services.mailer = { send: async () => ({ id: null, delivered: false }) };
    const inv = await invite('down@delivery.ca');
    expect(inv.emailStatus).toBe('failed');
    t.services.mailer = { send: async () => ({ id: `email-${++n}`, delivered: true }) };
  });

  it('rejects missing, wrong, old and tampered signatures', async () => {
    const body = JSON.stringify({ type: 'email.bounced', data: { email_id: 'email-1' } });
    const noSig = await t.app.inject({ method: 'POST', url: '/api/v1/webhooks/resend', payload: body, headers: { 'content-type': 'application/json' } });
    expect(noSig.statusCode).toBe(401);
    const wrong = await t.app.inject({ method: 'POST', url: '/api/v1/webhooks/resend', payload: body, headers: sign(body, 'whsec_' + Buffer.from('another-secret-another-secret!!').toString('base64')) });
    expect(wrong.statusCode).toBe(401);
    const old = await t.app.inject({ method: 'POST', url: '/api/v1/webhooks/resend', payload: body, headers: sign(body, SECRET, Math.floor(Date.now() / 1000) - 3600) });
    expect(old.statusCode).toBe(401);
    const headers = sign(body);
    const tampered = await t.app.inject({ method: 'POST', url: '/api/v1/webhooks/resend', payload: body.replace('email-1', 'email-2'), headers });
    expect(tampered.statusCode).toBe(401);
  });

  it('ignores unrelated events and unknown messages', async () => {
    expect((await hook({ type: 'email.opened', data: { email_id: 'email-1' } })).statusCode).toBe(204);
    expect((await hook({ type: 'email.bounced', data: { email_id: 'nope' } })).statusCode).toBe(204);
  });

  it('is off (503) without a signing secret', async () => {
    const t2 = await startApp(DB, { RESEND_API_KEY: 're_test_key' });
    const body = JSON.stringify({ type: 'email.bounced', data: { email_id: 'x' } });
    const r = await t2.app.inject({ method: 'POST', url: '/api/v1/webhooks/resend', payload: body, headers: sign(body) });
    expect(r.statusCode).toBe(503);
    await t2.close();
  });

  it('verifySvix accepts any of several signatures', () => {
    const body = '{"a":1}';
    const h = sign(body);
    expect(verifySvix(SECRET, { id: h['svix-id'], timestamp: h['svix-timestamp'], signature: `v1,AAAA ${h['svix-signature']}` }, body)).toBe(true);
  });
});
