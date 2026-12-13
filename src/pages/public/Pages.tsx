import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { appUrl } from '../../lib/surface';
import { SEO } from './seo';
import { FAQ, FEATURES, HOW_IT_WORKS, INDUSTRIES, INDUSTRY_BY_SLUG, type QA } from './content';

export { SEO };

function useSeo(path: string) {
  useEffect(() => {
    const s = SEO[path];
    if (!s) return;
    document.title = s.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', s.description);
    const canonical = `https://bluecollarshift.com${path === '/' ? '' : path}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', s.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', s.description);
  }, [path]);
}

function FaqList({ items, level = 3 }: { items: QA[]; level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <div className="pub-faq">
      {items.map((x) => (
        <details key={x.q}>
          <summary><H>{x.q}</H></summary>
          <p>{x.a}</p>
        </details>
      ))}
    </div>
  );
}

function Crumbs({ trail }: { trail: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="pub-crumbs">
      <ol>
        <li><Link to="/">Home</Link></li>
        {trail.map(([name, to]) => <li key={name}>{to ? <Link to={to}>{name}</Link> : <span aria-current="page">{name}</span>}</li>)}
      </ol>
    </nav>
  );
}

function Section({ children, tone }: { children: ReactNode; tone?: 'light' }) {
  return <section className={`pub-section ${tone ?? ''}`}><div className="pub-wrap">{children}</div></section>;
}


export function Home() {
  useSeo('/');
  return (
    <>
      <section className="pub-hero">
        <div className="pub-wrap pub-hero-grid">
          <div>
            <p className="pub-kicker">For construction, electrical, plumbing & HVAC companies</p>
            <h1>Know who’s on site. Pay the right hours.</h1>
            <p className="pub-lead">Blue Collar connects your office and your crews: schedules, GPS clock-in that works without signal, honest timesheets and payroll-ready hours — in one place.</p>
            <div className="pub-hero-cta">
              <a className="pub-btn" href={appUrl('/signup')}>Create your free account</a>
              <Link className="pub-btn ghost" to="/features">See how it works</Link>
            </div>
            <p className="pub-note">Free during launch · No credit card · iPhone & Android</p>
          </div>
          <img className="pub-hero-logo" src="/brand/logo.svg" alt="Blue Collar logo" width={320} height={315} />
        </div>
      </section>
      <Section>
        <h2>Everything a trades business needs to run its crews</h2>
        <div className="pub-grid">
          {FEATURES.slice(0, 6).map(([title, body]) => <article key={title} className="pub-card"><h3>{title}</h3><p>{body}</p></article>)}
        </div>
      </Section>
      <Section tone="light">
        <div className="pub-split">
          <div>
            <h2>Fair to employers. Fair to employees.</h2>
            <p>Every adjustment keeps the original clock record, needs a reason, notifies the employee and can be disputed. Clear records prevent arguments on payday.</p>
          </div>
          <ol className="pub-steps">
            <li><strong>Clock in</strong> on the job site — online or offline.</li>
            <li><strong>Review</strong> flagged events and approve timesheets.</li>
            <li><strong>Adjust</strong> with a reason — the employee sees it.</li>
            <li><strong>Calculate</strong> overtime and gross pay by your own company policy.</li>
          </ol>
        </div>
      </Section>
      <Section>
        <h2>Built for your trade</h2>
        <div className="pub-grid">
          {INDUSTRIES.map((i) => (
            <Link key={i.slug} to={`/industries/${i.slug}`} className="pub-card pub-card-link">
              <h3>{i.name}</h3>
              <p>{i.intro}</p>
            </Link>
          ))}
        </div>
      </Section>
      <Section tone="light">
        <h2>Questions contractors ask</h2>
        <FaqList items={FAQ.slice(0, 6)} />
        <p><Link to="/faq">See all questions →</Link></p>
      </Section>
      <Section>
        <div className="pub-final">
          <h2>Start in five minutes</h2>
          <p>Create your company, add a job site, invite your crew. They download the app and clock in.</p>
          <a className="pub-btn" href={appUrl('/signup')}>Get started free</a>
        </div>
      </Section>
    </>
  );
}

export function Features() {
  useSeo('/features');
  return (
    <Section>
      <h1>Features</h1>
      <p className="pub-lead">One connected platform: employer web dashboard, employee mobile app for iPhone and Android, and a secure backend.</p>
      <div className="pub-grid">{FEATURES.map(([title, body]) => <article key={title} className="pub-card"><h2 className="h3">{title}</h2><p>{body}</p></article>)}</div>
      <h2 style={{ marginTop: 48 }}>How it works</h2>
      <ol className="pub-steps">
        {HOW_IT_WORKS.map(([t, b]) => <li key={t}><strong>{t}.</strong> {b}</li>)}
      </ol>
      <h2 style={{ marginTop: 48 }}>Roles that match how your company works</h2>
      <p>Owners, administrators, managers, supervisors (limited to their job sites), payroll staff and employees each see only what they need. Permissions are enforced by our servers, not just hidden in the screen.</p>
      <p>Built for <Link to="/industries/construction">construction</Link>, <Link to="/industries/electrical">electrical</Link>, <Link to="/industries/plumbing">plumbing</Link> and <Link to="/industries/hvac">HVAC</Link> companies. Questions? Read the <Link to="/faq">FAQ</Link>.</p>
      <div className="pub-final"><a className="pub-btn" href={appUrl('/signup')}>Create your free account</a></div>
    </Section>
  );
}

export function Pricing() {
  useSeo('/pricing');
  return (
    <Section>
      <h1>Pricing</h1>
      <div className="pub-card pub-price">
        <h2>Launch plan</h2>
        <p className="pub-price-amount">$0</p>
        <p>Free while we launch. All features, unlimited employees, iPhone and Android apps.</p>
        <a className="pub-btn" href={appUrl('/signup')}>Create your account</a>
      </div>
      <p className="pub-note">Paid plans will be introduced later. Existing customers will get at least 60 days’ notice before any charge, and can export their data at any time.</p>
      <h2 style={{ marginTop: 48 }}>Everything is included</h2>
      <ul className="pub-checks">
        {FEATURES.map(([t]) => <li key={t}>{t}</li>)}
        <li>Unlimited employees, job sites and companies</li>
        <li>Employer web dashboard, iPhone and Android apps</li>
      </ul>
      <h2 style={{ marginTop: 48 }}>Pricing questions</h2>
      <FaqList items={FAQ.filter((x) => /cost|payroll|setup/i.test(x.q))} />
    </Section>
  );
}

export function Contact() {
  useSeo('/contact');
  return (
    <Section>
      <h1>Contact</h1>
      <div className="pub-grid">
        <article className="pub-card"><h2 className="h3">Sales & demos</h2><p><a href="mailto:hello@bluecollarshift.com">hello@bluecollarshift.com</a></p></article>
        <article className="pub-card"><h2 className="h3">Customer support</h2><p><a href="mailto:support@bluecollarshift.com">support@bluecollarshift.com</a></p><p>Mon–Fri, 8 am – 5 pm Mountain Time.</p></article>
        <article className="pub-card"><h2 className="h3">Security reports</h2><p><a href="mailto:security@bluecollarshift.com">security@bluecollarshift.com</a> — see our <Link to="/security">disclosure policy</Link>.</p></article>
        <article className="pub-card"><h2 className="h3">Privacy requests</h2><p><a href="mailto:privacy@bluecollarshift.com">privacy@bluecollarshift.com</a> — access or correction of your personal information.</p></article>
      </div>
      <h2 style={{ marginTop: 48 }}>Getting help faster</h2>
      <p>Tell us your company name, what you were doing and what you expected to happen. A screenshot helps. Signed-in users can also send feedback — typed or as a voice note — from the Feedback button inside the app.</p>
      <p>We reply to support emails within one business day. Many answers are already in the <Link to="/faq">FAQ</Link>.</p>
    </Section>
  );
}

function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <Section>
      <article className="pub-legal-doc">
        <h1>{title}</h1>
        <p className="pub-note">Last updated {updated}. <strong>Draft — to be reviewed by a lawyer before launch.</strong></p>
        {children}
      </article>
    </Section>
  );
}

export function Privacy() {
  useSeo('/privacy');
  return (
    <Legal title="Privacy policy" updated="November 27, 2026">
      <h2>What we collect</h2>
      <p>Account details (name, email), company information, schedules, attendance events (time, and location at the moment of clock-in/out when you allow it), timesheet adjustments, pay rates and pay summaries entered by your employer, messages you send in Blue Collar, and technical logs needed for security.</p>
      <h2>Location</h2>
      <p>The mobile app reads your location only when you clock in, clock out or start/end a break. We do not track location continuously or in the background.</p>
      <h2>How we use it</h2>
      <p>To provide the service to your employer, verify attendance, calculate hours, send notifications, keep the service secure and meet legal obligations. We do not sell personal information.</p>
      <h2>Who can see it</h2>
      <p>Your employer’s authorised staff, according to their role. Blue Collar staff cannot see company payroll, hours or messages except through time-limited, audited support access requested to resolve an issue.</p>
      <h2>Where it is stored</h2>
      <p>Our database is hosted by Supabase in Canada (Montréal region). Our application server is hosted by Render in the United States. Email delivery uses Resend; push notifications use Apple and Google services via Expo; sign-up and sign-in may use Cloudflare Turnstile to block bots. Voice notes, screenshots and safety photos are stored privately and are only shared through short-lived links.</p>
      <h2>Retention</h2>
      <p>Attendance and payroll records are kept while your employer’s account is active and as long as required by the employment-standards record-keeping rules that apply to your employer. Deleted accounts are removed from backups within 30 days of expiry.</p>
      <h2>Your rights</h2>
      <p>You can ask your employer, or us at <a href="mailto:privacy@bluecollarshift.com">privacy@bluecollarshift.com</a>, for access to or correction of your personal information under the privacy laws that apply where you work.</p>
    </Legal>
  );
}

export function Terms() {
  useSeo('/terms');
  return (
    <Legal title="Terms of service" updated="November 27, 2026">
      <h2>The service</h2>
      <p>Blue Collar provides scheduling, attendance tracking, timesheet management, messaging and payroll preparation tools. Payroll figures are gross-pay estimates. Blue Collar does not calculate taxes or statutory deductions and is not a payroll remittance service.</p>
      <h2>Employer responsibilities</h2>
      <p>Employers are responsible for complying with the employment laws that apply to them, setting their overtime policy correctly (including exemptions), reviewing and approving timesheets, and paying employees correctly.</p>
      <h2>Acceptable use</h2>
      <p>No attempts to access another company’s data, bypass security, or misuse location or messaging features. Users must be at least 18 years old.</p>
      <h2>Availability and data</h2>
      <p>We work to keep the service available and data backed up, but the service is provided “as is”. You can export your data at any time.</p>
      <h2>Contact</h2>
      <p><a href="mailto:legal@bluecollarshift.com">legal@bluecollarshift.com</a></p>
    </Legal>
  );
}

export function SecurityPolicy() {
  useSeo('/security');
  return (
    <Legal title="Security & vulnerability disclosure" updated="November 27, 2026">
      <h2>How we protect your data</h2>
      <ul>
        <li>Every request is authenticated and authorised on our servers, and again by row-level security in the database.</li>
        <li>Each company’s data is isolated. Original attendance records and audit logs cannot be modified.</li>
        <li>Platform administrators must use two-step verification. Support access is time-limited and audited.</li>
        <li>Encryption in transit (TLS) and at rest. Automated backups with point-in-time recovery.</li>
      </ul>
      <h2>Report a vulnerability</h2>
      <p>Email <a href="mailto:security@bluecollarshift.com">security@bluecollarshift.com</a> with steps to reproduce. Please do not access other customers’ data, degrade the service, or publicly disclose before we have fixed the issue. We aim to acknowledge reports within 2 business days and fix critical issues within 7 days. We will not take legal action against good-faith research that follows this policy.</p>
      <p>Machine-readable contact: <a href="/.well-known/security.txt">/.well-known/security.txt</a></p>
    </Legal>
  );
}

export function FaqPage() {
  useSeo('/faq');
  return (
    <Section>
      <Crumbs trail={[['FAQ']]} />
      <h1>Frequently asked questions</h1>
      <p className="pub-lead">Straight answers about Blue Collar for contractors, office managers and crews.</p>
      <FaqList items={FAQ} level={2} />
      <p>Still have a question? Email <a href="mailto:hello@bluecollarshift.com">hello@bluecollarshift.com</a>.</p>
      <div className="pub-final"><a className="pub-btn" href={appUrl('/signup')}>Create your free account</a></div>
    </Section>
  );
}

export function IndustriesPage() {
  useSeo('/industries');
  return (
    <Section>
      <Crumbs trail={[['Industries']]} />
      <h1>Built for trade businesses with crews in the field</h1>
      <p className="pub-lead">Blue Collar fits companies whose people work on job sites, not at desks — from a small crew to many sites across Canada, the United States and Mexico.</p>
      <div className="pub-grid">
        {INDUSTRIES.map((i) => (
          <Link key={i.slug} to={`/industries/${i.slug}`} className="pub-card pub-card-link">
            <h2 className="h3">{i.name}</h2>
            <p>{i.intro}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}

export function IndustryPage({ slug: fixed }: { slug?: string }) {
  const params = useParams();
  const slug = fixed ?? params.slug ?? '';
  const ind = INDUSTRY_BY_SLUG[slug];
  useSeo(ind ? `/industries/${slug}` : '/404');
  if (!ind) return <NotFound />;
  return (
    <>
      <Section>
        <Crumbs trail={[['Industries', '/industries'], [ind.name]]} />
        <h1>{ind.h1}</h1>
        <p className="pub-lead">{ind.intro}</p>
        <a className="pub-btn" href={appUrl('/signup')}>Start free</a>
      </Section>
      <Section tone="light">
        <div className="pub-split">
          <div>
            <h2>Sound familiar?</h2>
            <ul>{ind.problems.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <div>
            <h2>How Blue Collar helps</h2>
            {ind.solutions.map(([t, b]) => <p key={t}><strong>{t}.</strong> {b}</p>)}
          </div>
        </div>
      </Section>
      <Section>
        <h2>{ind.name} questions</h2>
        <FaqList items={ind.faq} />
        <p>See <Link to="/features">all features</Link>, <Link to="/pricing">pricing</Link> and the full <Link to="/faq">FAQ</Link>.</p>
      </Section>
    </>
  );
}

export function NotFound() {
  useSeo('/404');
  return (
    <Section>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <p><Link to="/">Home</Link> · <Link to="/features">Features</Link> · <Link to="/faq">FAQ</Link> · <Link to="/contact">Contact</Link></p>
    </Section>
  );
}
