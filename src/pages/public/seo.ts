/**
 * One source of truth for public-page SEO: titles, descriptions, breadcrumbs and schema.org structured data.
 * Used by the pages (client-side title) and scripts/prerender.mjs (static HTML, sitemap, llms-full.txt).
 */
import { FAQ, FEATURES, INDUSTRIES, type QA } from './content';

export const SITE = 'https://bluecollarshift.com';

export interface PageSeo {
  title: string;
  description: string;
  /** Short name used in breadcrumbs and the sitemap. */
  name: string;
  /** Sitemap priority hint and change frequency. */
  priority?: number;
  changefreq?: 'weekly' | 'monthly' | 'yearly';
  /** Exclude from sitemap and ask search engines not to index (e.g. 404). */
  noindex?: boolean;
}

export const SEO: Record<string, PageSeo> = {
  '/': {
    name: 'Home',
    title: 'Blue Collar — Crew scheduling, GPS time clock & payroll prep for the trades',
    description: 'Schedule crews, verify clock-ins with GPS (even offline), approve timesheets transparently and prepare payroll. For construction, electrical, plumbing and HVAC companies in Canada, the US and Mexico. Free during launch.',
    priority: 1,
    changefreq: 'weekly',
  },
  '/features': {
    name: 'Features',
    title: 'Features — Offline GPS clock-in, scheduling, timesheets & payroll exports | Blue Collar',
    description: 'Offline clock-in with GPS, job-site maps, scheduling, transparent timesheet adjustments, your own overtime policy, crew clock-in, shift swaps, time off, safety forms, messaging and payroll exports.',
    priority: 0.9,
    changefreq: 'monthly',
  },
  '/pricing': {
    name: 'Pricing',
    title: 'Pricing — Free during launch, unlimited employees | Blue Collar',
    description: 'Blue Collar is free during launch: all features, unlimited employees, iPhone and Android apps. No credit card required. 60 days’ notice before any paid plan.',
    priority: 0.8,
    changefreq: 'monthly',
  },
  '/faq': {
    name: 'FAQ',
    title: 'Frequently asked questions — Blue Collar',
    description: 'Answers about Blue Collar: pricing, offline clock-in, GPS and privacy, crew clock-in, overtime, payroll exports, languages, security and data location.',
    priority: 0.8,
    changefreq: 'monthly',
  },
  '/industries': {
    name: 'Industries',
    title: 'Time tracking & scheduling for construction, electrical, plumbing and HVAC | Blue Collar',
    description: 'Blue Collar is built for trade businesses with crews in the field: construction, electrical, plumbing and HVAC companies.',
    priority: 0.7,
    changefreq: 'monthly',
  },
  ...Object.fromEntries(
    INDUSTRIES.map((i) => [`/industries/${i.slug}`, { name: i.name, title: i.title, description: i.description, priority: 0.7, changefreq: 'monthly' } satisfies PageSeo]),
  ),
  '/contact': {
    name: 'Contact',
    title: 'Contact — Sales, support and security | Blue Collar',
    description: 'Contact Blue Collar for demos, customer support or security reports. Support Monday to Friday, 8 am – 5 pm Mountain Time.',
    priority: 0.5,
    changefreq: 'yearly',
  },
  '/security': {
    name: 'Security',
    title: 'Security & vulnerability disclosure — Blue Collar',
    description: 'How Blue Collar protects company data — server and database authorisation, isolation, audit logs, encryption — and how to report a security issue.',
    priority: 0.4,
    changefreq: 'yearly',
  },
  '/privacy': {
    name: 'Privacy policy',
    title: 'Privacy policy — Blue Collar',
    description: 'How Blue Collar collects, uses and protects personal information, including location at clock events only.',
    priority: 0.3,
    changefreq: 'yearly',
  },
  '/terms': {
    name: 'Terms of service',
    title: 'Terms of service — Blue Collar',
    description: 'The terms that apply when you use Blue Collar: the service, employer responsibilities, acceptable use and your data.',
    priority: 0.3,
    changefreq: 'yearly',
  },
  '/404': {
    name: 'Page not found',
    title: 'Page not found — Blue Collar',
    description: 'This page does not exist.',
    noindex: true,
  },
};

const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Blue Collar',
  url: SITE,
  logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
  email: 'hello@bluecollarshift.com',
  areaServed: ['CA', 'US', 'MX'],
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'sales', email: 'hello@bluecollarshift.com', availableLanguage: ['en', 'es', 'fr'] },
    { '@type': 'ContactPoint', contactType: 'customer support', email: 'support@bluecollarshift.com', availableLanguage: ['en'], hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' } },
  ],
};

const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: SITE,
  name: 'Blue Collar',
  inLanguage: 'en',
  publisher: { '@id': `${SITE}/#organization` },
};

const APP = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE}/#software`,
  name: 'Blue Collar',
  url: SITE,
  applicationCategory: 'BusinessApplication',
  applicationSubCategory: 'Workforce management',
  operatingSystem: 'Web, iOS, Android',
  description: SEO['/'].description,
  featureList: FEATURES.map(([t]) => t),
  availableLanguage: ['en', 'es-MX', 'fr-CA', 'pa', 'hi', 'gu'],
  audience: { '@type': 'BusinessAudience', audienceType: 'Construction and skilled-trade companies' },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD', availability: 'https://schema.org/InStock', description: 'Free during launch — all features, unlimited employees.' },
  publisher: { '@id': `${SITE}/#organization` },
  image: `${SITE}/og-image.png`,
};

const faqLd = (items: QA[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
});

function breadcrumbs(url: string) {
  const parts = url.split('/').filter(Boolean);
  const items = [{ name: 'Home', url: SITE }];
  let path = '';
  for (const p of parts) {
    path += `/${p}`;
    items.push({ name: SEO[path]?.name ?? p, url: `${SITE}${path}` });
  }
  return { '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.url })) };
}

/** schema.org graph for one page (JSON-LD). */
export function structuredData(url: string) {
  const s = SEO[url];
  const canonical = `${SITE}${url === '/' ? '' : url}`;
  const page = { '@type': url === '/faq' ? 'FAQPage' : 'WebPage', '@id': `${canonical}#webpage`, url: canonical, name: s.title, description: s.description, isPartOf: { '@id': `${SITE}/#website` }, inLanguage: 'en' };
  const graph: object[] = [ORG, WEBSITE];
  if (url === '/' || url === '/features' || url === '/pricing') graph.push(APP);
  if (url === '/') graph.push({ ...page, about: { '@id': `${SITE}/#software` } }, faqLd(FAQ.slice(0, 6)));
  else if (url === '/faq') graph.push({ ...page, ...faqLd(FAQ) }, breadcrumbs(url));
  else if (url.startsWith('/industries/')) {
    const ind = INDUSTRIES.find((i) => `/industries/${i.slug}` === url)!;
    graph.push({ ...page, about: { '@id': `${SITE}/#software` } }, faqLd(ind.faq), breadcrumbs(url));
  } else if (url !== '/404') graph.push(page, breadcrumbs(url));
  return { '@context': 'https://schema.org', '@graph': graph };
}

export const PUBLIC_ROUTES = Object.keys(SEO);
