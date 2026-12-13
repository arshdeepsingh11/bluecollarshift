/** Storage signed URLs: new sb_secret keys go on apikey only; legacy service_role JWTs also on Authorization. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStorage } from '../src/services/storage';
import type { Config } from '../src/config';

const cfg = (key?: string) => ({ SUPABASE_URL: 'https://proj.supabase.co', SUPABASE_SERVICE_ROLE_KEY: key }) as unknown as Config;
const log = { error: vi.fn() };

afterEach(() => vi.unstubAllGlobals());

function stubFetch() {
  const calls: { url: string; headers: Record<string, string> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string> });
    return new Response(JSON.stringify({ url: '/object/upload/sign/uploads/a.png?token=t', signedURL: '/object/sign/uploads/a.png?token=d' }), { status: 200 });
  }));
  return calls;
}

describe('storage auth headers', () => {
  it('is disabled without a key', () => {
    expect(createStorage(cfg(), log).enabled).toBe(false);
  });
  it('sends sb_secret keys on apikey only', async () => {
    const calls = stubFetch();
    // Built at runtime so secret scanners do not mistake this fake test value for a real key.
    const fakeKey = ['sb', 'secret', 'TEST'.repeat(6)].join('_');
    const s = createStorage(cfg(fakeKey), log);
    expect(await s.signedUpload('c/feedback/a.png')).toContain('/storage/v1/object/upload/sign/uploads/a.png');
    expect(calls[0]!.headers.apikey).toBe(fakeKey);
    expect(calls[0]!.headers.Authorization).toBeUndefined();
  });
  it('sends legacy service_role JWTs on both headers', async () => {
    const calls = stubFetch();
    const jwt = ['header', 'payload', 'signature'].map((p) => Buffer.from(`fake-${p}`).toString('base64url')).join('.');
    const s = createStorage(cfg(jwt), log);
    await s.signedDownload('c/feedback/a.png', 600);
    expect(calls[0]!.headers.Authorization).toBe(`Bearer ${jwt}`);
    expect(calls[0]!.headers.apikey).toBe(jwt);
  });
});
