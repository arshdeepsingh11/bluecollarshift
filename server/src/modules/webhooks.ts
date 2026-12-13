import type { FastifyInstance } from 'fastify';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { notify } from '../services/notify';

/**
 * Resend delivery webhook (signed with Svix). Marks invitation emails delivered / bounced / complained
 * and tells the person who sent the invitation when it bounced, so a mistyped address is fixed at once.
 * Off (503) until RESEND_WEBHOOK_SECRET is set. Never trusts the body until the signature is verified.
 */

const TOLERANCE_S = 5 * 60;

/** Svix signature check: base64(HMAC-SHA256(secret, `${id}.${timestamp}.${body}`)), header "v1,<sig> v1,<sig2>". */
export function verifySvix(secret: string, headers: { id?: string; timestamp?: string; signature?: string }, body: string, now = Date.now()) {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(now / 1000 - ts) > TOLERANCE_S) return false;
  const key = Buffer.from(secret.startsWith('whsec_') ? secret.slice(6) : secret, 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
  return signature.split(' ').some((part) => {
    const [version, sig] = part.split(',');
    if (version !== 'v1' || !sig) return false;
    const given = Buffer.from(sig, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

const STATUS: Record<string, 'delivered' | 'bounced' | 'complained'> = {
  'email.delivered': 'delivered',
  'email.bounced': 'bounced',
  'email.complained': 'complained',
};

export default async function webhookRoutes(app: FastifyInstance) {
  const { db, emit } = app.services;
  const secret = () => app.services.config.RESEND_WEBHOOK_SECRET;

  // This plugin is encapsulated: keep the raw body (needed for the signature) without affecting other routes.
  app.addContentTypeParser('application/json', { parseAs: 'string', bodyLimit: 64 * 1024 }, (_req, body, done) => done(null, body));

  app.post('/webhooks/resend', { config: { public: true, rateLimit: { max: 300, timeWindow: '1 minute' } } }, async (req, reply) => {
    const s = secret();
    if (!s) return reply.status(503).send({ error: 'Webhook not configured' });
    const raw = typeof req.body === 'string' ? req.body : '';
    const h = req.headers;
    const ok = verifySvix(s, { id: h['svix-id'] as string | undefined, timestamp: h['svix-timestamp'] as string | undefined, signature: h['svix-signature'] as string | undefined }, raw);
    if (!ok) return reply.status(401).send({ error: 'Invalid signature' });

    let event: { type?: string; data?: { email_id?: string } };
    try {
      event = JSON.parse(raw);
    } catch {
      return reply.status(400).send({ error: 'Invalid JSON' });
    }
    const status = event.type ? STATUS[event.type] : undefined;
    const messageId = event.data?.email_id;
    if (!status || !messageId) return reply.status(204).send(); // other events are ignored

    await db.asSystem(async (tx) => {
      // Never downgrade: a late "delivered" must not hide an earlier bounce.
      const { rows } = await tx.query(
        `update app.invitations set email_status = $2, email_status_at = now()
          where email_message_id = $1 and not (email_status in ('bounced', 'complained') and $2 = 'delivered')
          returning id, company_id, email, invited_by, accepted_at, revoked_at`,
        [messageId, status],
      );
      const inv = rows[0];
      if (inv && status === 'bounced' && !inv.accepted_at && !inv.revoked_at && inv.invited_by) {
        await notify(tx, {
          userIds: [inv.invited_by],
          companyId: inv.company_id,
          type: 'invite.bounced',
          msg: { key: 'invite.bounced', vars: { email: inv.email } },
          data: { invitationId: inv.id, companyId: inv.company_id },
          dedupeKey: `invite-bounced:${inv.id}`,
        }, emit);
      }
    });
    return reply.status(204).send();
  });
}
