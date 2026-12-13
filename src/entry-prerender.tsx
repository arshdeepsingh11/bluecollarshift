import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { PublicLayout, PublicRoutes } from './surfaces/PublicSite';
import { SEO, PUBLIC_ROUTES, structuredData, SITE } from './pages/public/seo';
import { FAQ, FEATURES, HOW_IT_WORKS, INDUSTRIES } from './pages/public/content';

/** Build-time only: renders public pages to static HTML for speed, SEO and AI answer engines. */
export function render(url: string) {
  const html = renderToString(
    <StaticRouter location={url}>
      <PublicLayout>
        <PublicRoutes />
      </PublicLayout>
    </StaticRouter>,
  );
  return { html, seo: SEO[url], jsonLd: structuredData(url) };
}
export const routes = PUBLIC_ROUTES;
export const site = SITE;
export const content = { FAQ, FEATURES, HOW_IT_WORKS, INDUSTRIES, SEO };
