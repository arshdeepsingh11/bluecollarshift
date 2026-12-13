/** Public-site SEO and CSP guards. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { SEO, PUBLIC_ROUTES, structuredData } from '../../src/pages/public/seo';
import { FAQ, INDUSTRIES } from '../../src/pages/public/content';

const root = join(__dirname, '..', '..');

describe('public SEO', () => {
  it('every page has a unique title and a useful description', () => {
    const titles = new Set<string>();
    for (const url of PUBLIC_ROUTES) {
      const s = SEO[url];
      expect(s.title.length, url).toBeLessThanOrEqual(90);
      if (!s.noindex) expect(s.description.length, url).toBeGreaterThanOrEqual(50);
      expect(s.description.length, url).toBeLessThanOrEqual(230);
      expect(titles.has(s.title), url).toBe(false);
      titles.add(s.title);
    }
  });
  it('every industry page is routed and has FAQs', () => {
    for (const i of INDUSTRIES) {
      expect(PUBLIC_ROUTES).toContain(`/industries/${i.slug}`);
      expect(i.faq.length).toBeGreaterThan(0);
    }
  });
  it('structured data is valid JSON with Organization on every indexable page', () => {
    for (const url of PUBLIC_ROUTES.filter((u) => !SEO[u].noindex)) {
      const ld = JSON.parse(JSON.stringify(structuredData(url))) as { '@graph': { '@type': string }[] };
      expect(ld['@graph'].some((n) => n['@type'] === 'Organization'), url).toBe(true);
    }
    expect(FAQ.length).toBeGreaterThanOrEqual(10);
  });
});

describe('CSP', () => {
  it('allows the pre-render inline script by its exact hash', () => {
    const pre = readFileSync(join(root, 'scripts', 'prerender.mjs'), 'utf8');
    // The template literal in prerender.mjs writes `\\.` which becomes `\.` in the HTML.
    const m = pre.match(/<script>(if\(\/\^\(app\|admin\)[^<]*)<\/script>/);
    expect(m).not.toBeNull();
    const inline = m![1].replace(/\\\\/g, '\\');
    const hash = `'sha256-${createHash('sha256').update(inline).digest('base64')}'`;
    expect(readFileSync(join(root, 'vercel.json'), 'utf8')).toContain(hash);
  });
});
