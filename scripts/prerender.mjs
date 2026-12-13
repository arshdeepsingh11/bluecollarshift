// Pre-renders public website pages into static HTML (runs after `vite build`), then writes
// sitemap.xml and llms-full.txt from the same content so they never go out of date.
import { build } from 'vite';
import { readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const outSsr = path.join(root, 'node_modules/.prerender');
await build({ root, logLevel: 'warn', build: { ssr: 'src/entry-prerender.tsx', outDir: outSsr, emptyOutDir: true }, ssr: { noExternal: ['react-router', 'react-router-dom'] } });
const { render, routes, site, content } = await import(pathToFileURL(path.join(outSsr, 'entry-prerender.js')).href); // file URL so it works on Windows
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
await writeFile(path.join(dist, 'app.html'), template); // plain SPA shell for app./admin.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const today = new Date().toISOString().slice(0, 10);

for (const url of routes) {
  const { html, seo, jsonLd } = render(url);
  const canonical = `${site}${url === '/' ? '' : url}`;
  const head = [
    seo.noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
    seo.noindex ? '' : `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    // JSON.stringify output is safe inside <script> once "<" is escaped.
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n    ');
  const page = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(seo.title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(seo.description)}" />`)
    .replace('<!--seo-->', head)
    // On app./admin. subdomains the same index.html is served: clear the marketing HTML before paint.
    .replace('<div id="root"><!--app--></div>', `<div id="root" data-prerendered="true">${html}</div><script>if(/^(app|admin)\\./.test(location.hostname))document.getElementById('root').innerHTML=''</script>`);
  const file = url === '/' ? 'index.html' : `${url.slice(1)}.html`;
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), page);
  console.log(`prerendered ${url} -> dist/${file} (${(html.length / 1024).toFixed(1)} KB)`);
}

// sitemap.xml
const urls = routes.filter((u) => !content.SEO[u].noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod><changefreq>${content.SEO[u].changefreq ?? 'monthly'}</changefreq><priority>${(content.SEO[u].priority ?? 0.5).toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);

// llms-full.txt: the whole public knowledge in plain Markdown for AI assistants (GEO/AEO).
const { FAQ, FEATURES, HOW_IT_WORKS, INDUSTRIES } = content;
const full = [
  '# Blue Collar — full product information',
  '',
  `> ${content.SEO['/'].description}`,
  '',
  `Website: ${site} · Sign up: https://app.bluecollarshift.com/signup · Contact: hello@bluecollarshift.com · Updated: ${today}`,
  '',
  '## Features',
  ...FEATURES.map(([t, b]) => `- **${t}:** ${b}`),
  '',
  '## How it works',
  ...HOW_IT_WORKS.map(([t, b], i) => `${i + 1}. **${t}.** ${b}`),
  '',
  '## Pricing',
  '- Free during launch: all features, unlimited employees, iPhone and Android apps. No credit card required.',
  '- When paid plans are introduced, existing customers get at least 60 days’ notice and can export their data at any time.',
  '',
  '## Industries',
  ...INDUSTRIES.flatMap((i) => [`### ${i.name} (${site}/industries/${i.slug})`, i.intro, ...i.solutions.map(([t, b]) => `- **${t}:** ${b}`), '']),
  '## Frequently asked questions',
  ...FAQ.flatMap((x) => [`### ${x.q}`, x.a, '']),
  ...INDUSTRIES.flatMap((i) => i.faq.flatMap((x) => [`### ${x.q}`, x.a, ''])),
  '## Important facts',
  '- Payroll output is a gross-pay estimate. Blue Collar does not calculate taxes or statutory deductions and does not pay employees.',
  '- Location is captured only at clock events. There is no continuous or background tracking.',
  '- Each company sets its own overtime policy; Blue Collar does not give legal advice.',
  '',
].join('\n');
await writeFile(path.join(dist, 'llms-full.txt'), full);
console.log(`sitemap.xml (${urls.length} URLs), llms-full.txt (${(full.length / 1024).toFixed(1)} KB)`);
await rm(outSsr, { recursive: true, force: true });
