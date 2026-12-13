/**
 * Public-site content shared by the pages, the pre-renderer (structured data) and llms-full.txt.
 * Plain data, no React — keep every statement true to what the product does today.
 */

export interface QA {
  q: string;
  a: string;
}

export const FEATURES: [string, string][] = [
  ['Clock in anywhere — even offline', 'Employees clock in and out from their phone. No signal on site? Events are saved on the phone and sync automatically when back online, with device and server times kept for review.'],
  ['GPS verification without tracking', 'Location is captured only at clock-in and clock-out and compared with the job-site radius. Out-of-range events are flagged for review, never silently rejected. No continuous tracking.'],
  ['Scheduling by job site', 'Create shifts and recurring weeks, assign crews, add instructions and open spots. Employees are notified instantly; changes keep a full history.'],
  ['Transparent timesheet adjustments', 'Correct hours with a required reason. The original record is never overwritten — employees see the original, the change, who made it and why, and can dispute it.'],
  ['Your overtime policy', 'Daily, weekly, both or none — you set the hours and the rate to match your company policy. Never double-counted, with a clear explanation of every number.'],
  ['Crew clock-in', 'A foreman clocks in the whole crew from one phone — even offline. Every entry records who made it.'],
  ['Shift swaps, open shifts & time off', 'Workers swap shifts, pick up open shifts and request time off from their phone. Managers approve in one tap and get warned about conflicts.'],
  ['No-show and overtime alerts', 'Get told when someone has not clocked in for a scheduled shift, or is about to go into overtime — before it costs you.'],
  ['Safety forms', 'Report incidents, near misses and hazards with a photo. Run toolbox talks and collect sign-offs on each worker’s phone.'],
  ['Your language', 'English, Español, Français, ਪੰਜਾਬੀ, हिन्दी and ગુજરાતી — each person picks their own, including emails and alerts.'],
  ['Payroll preparation', 'Approved hours flow into pay-period summaries with regular and overtime hours, gross estimates and an explanation of every number. Export for ADP, Gusto, QuickBooks, Wagepoint or a spreadsheet.'],
  ['Built-in messaging', 'Message employees and crews in real time, send announcements, see read receipts. No SMS fees, no third-party chat.'],
  ['Security first', 'Every request is authorised on our servers and again by the database. Company data is isolated. Administrators use two-step verification. All sensitive changes are audited.'],
];

export const HOW_IT_WORKS: [string, string][] = [
  ['Create your company', 'Sign up free, choose your country, time zone and currency, and set your overtime policy.'],
  ['Add job sites', 'Drop a pin on the map and set the check-in radius for each site.'],
  ['Invite your crew', 'Send invitations by email in each worker’s language. They install the app on iPhone or Android.'],
  ['Schedule and clock in', 'Build the week’s shifts. Workers clock in on site — with or without signal.'],
  ['Approve and export', 'Review flagged events, approve timesheets and export payroll-ready hours.'],
];

export const FAQ: QA[] = [
  { q: 'What is Blue Collar?', a: 'Blue Collar is workforce management software for construction and skilled-trade companies. It combines crew scheduling, GPS-verified clock-in that works offline, timesheet approval, payroll preparation, safety forms and team messaging in one web dashboard with iPhone and Android apps for employees.' },
  { q: 'Who is Blue Collar for?', a: 'Contractors and trade businesses with crews in the field — general construction, electrical, plumbing, HVAC and similar companies in Canada, the United States and Mexico, from a handful of workers to large crews across many job sites.' },
  { q: 'How much does Blue Collar cost?', a: 'Blue Collar is free during launch, with all features and unlimited employees. No credit card is required. When paid plans are introduced, existing customers get at least 60 days’ notice and can export their data at any time.' },
  { q: 'Does clock-in work without cell signal?', a: 'Yes. The mobile app saves clock-in, clock-out and break events on the phone when there is no signal and syncs them automatically when the phone reconnects. Both the phone time and the server time are kept so managers can review them.' },
  { q: 'Does Blue Collar track employees’ location all day?', a: 'No. Location is read only at the moment an employee clocks in, clocks out or starts or ends a break, and compared with the job-site radius. There is no continuous or background tracking.' },
  { q: 'Can a foreman clock in the whole crew?', a: 'Yes. A crew lead can clock in and out everyone on the same shift from one phone, even offline. Every event records who entered it, so the timesheet stays honest.' },
  { q: 'How does Blue Collar handle overtime?', a: 'Each company sets its own policy: overtime after a number of hours per day, per week, both, or not at all, and the overtime rate. Blue Collar applies exactly that policy, never counts the same hours twice and explains every calculation. Adjust it to match your company policy and the rules where you operate.' },
  { q: 'Does Blue Collar run payroll or calculate taxes?', a: 'No. Blue Collar prepares payroll: approved regular and overtime hours and gross-pay estimates per pay period. You export them to ADP, Gusto, QuickBooks Online, Wagepoint or a spreadsheet and run payroll there. It does not calculate taxes or deductions or pay employees.' },
  { q: 'What happens when a manager changes someone’s hours?', a: 'The original clock record is never overwritten. Every change needs a reason, the employee is notified and can see the original, the change, who made it and why — and can dispute it.' },
  { q: 'Which languages does Blue Collar support?', a: 'English, Spanish (Mexico), French (Canada), Punjabi, Hindi and Gujarati. Each person chooses their own language, and their emails and notifications follow it.' },
  { q: 'Can workers swap shifts or request time off?', a: 'Yes. Employees can pick up open shifts, ask a coworker to swap, give up a shift or request time off from the app. Managers approve in one tap and are warned about overlaps, time off and availability.' },
  { q: 'Is our company’s data secure?', a: 'Every request is checked on our servers and again by row-level security in the database, so one company can never see another’s data. Original attendance records and audit logs cannot be modified, administrators use two-step verification, and data is encrypted in transit and at rest.' },
  { q: 'Where is the data stored?', a: 'The database is hosted by Supabase in Canada (Montréal region). The application server runs on Render in the United States.' },
  { q: 'How long does setup take?', a: 'Most companies are running in minutes: create the company, add a job site, invite the crew. Workers install the app and clock in.' },
];

export interface Industry {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  problems: string[];
  solutions: [string, string][];
  faq: QA[];
}

export const INDUSTRIES: Industry[] = [
  {
    slug: 'construction',
    name: 'Construction',
    title: 'Construction time tracking & crew scheduling app — Blue Collar',
    description: 'GPS time clock, crew scheduling and payroll-ready timesheets for construction companies. Offline clock-in, foreman crew clock-in, safety forms and toolbox talks.',
    h1: 'Time tracking and scheduling for construction crews',
    intro: 'Run every job site from one place: schedule crews, verify who is on site with GPS clock-in that works without signal, run toolbox talks and send approved hours to payroll.',
    problems: [
      'Paper timesheets filled in at the end of the week from memory.',
      'No signal on new sites, basements and remote locations.',
      'Foremen texting hours to the office.',
      'Safety talks with no record of who attended.',
    ],
    solutions: [
      ['Crew clock-in by the foreman', 'One phone clocks in the whole crew, even offline, with a record of who entered each event.'],
      ['Job-site check-in radius', 'Each site has its own map pin and radius; clock-ins outside it are flagged for review.'],
      ['Toolbox talks and incident reports', 'Record the topic, collect sign-offs on each worker’s phone and report hazards with a photo.'],
      ['Payroll-ready hours', 'Approved hours become pay-period summaries you can export to ADP, Gusto, QuickBooks or Wagepoint.'],
    ],
    faq: [
      { q: 'Can a foreman clock in a construction crew from one phone?', a: 'Yes. Crew leads can clock in, start breaks and clock out everyone on their shift from one device, and it works offline.' },
      { q: 'Does it work on remote sites with no signal?', a: 'Yes. Events are stored on the phone and sync automatically when it reconnects, with phone and server times kept for review.' },
    ],
  },
  {
    slug: 'electrical',
    name: 'Electrical',
    title: 'Time tracking & scheduling app for electrical contractors — Blue Collar',
    description: 'Schedule electricians across job sites, verify clock-ins with GPS, handle shift swaps and time off, and export payroll-ready hours. Free during launch.',
    h1: 'Scheduling and time tracking for electrical contractors',
    intro: 'Keep electricians and apprentices on the right jobs, know who clocked in where, and approve timesheets without chasing anyone.',
    problems: [
      'Electricians moving between several sites in one week.',
      'Apprentices and journeypersons on different schedules.',
      'Last-minute changes communicated by text.',
      'Overtime discovered only on payday.',
    ],
    solutions: [
      ['Shifts by job site', 'Assign people to sites with instructions; changes notify them instantly.'],
      ['Open shifts and swaps', 'Post open spots and let qualified workers pick them up or swap, with manager approval.'],
      ['Overtime alerts', 'See who is close to overtime before it happens, based on your own policy.'],
      ['Transparent adjustments', 'Every change to hours has a reason and is visible to the employee.'],
    ],
    faq: [
      { q: 'Can electricians swap shifts without calling the office?', a: 'Yes. A worker asks a coworker in the app, the coworker accepts, and a manager approves in one tap.' },
      { q: 'Will I know before an electrician goes into overtime?', a: 'Yes. Blue Collar watches hours against your company’s overtime policy and alerts managers before the threshold.' },
    ],
  },
  {
    slug: 'plumbing',
    name: 'Plumbing',
    title: 'Time tracking & scheduling app for plumbing companies — Blue Collar',
    description: 'GPS clock-in, scheduling and timesheets for plumbing companies and service crews. Works offline, no continuous tracking, payroll exports included.',
    h1: 'Scheduling and time tracking for plumbing companies',
    intro: 'Plan your plumbers’ week, confirm arrival on site with a clock-in at the job, and turn approved hours into payroll — without paper.',
    problems: [
      'Crews spread across many addresses every day.',
      'Arguments about start and finish times.',
      'Time-off requests lost in texts.',
      'Hours re-typed into the payroll system.',
    ],
    solutions: [
      ['GPS clock-in at the job', 'Location is checked only when clocking in or out — never tracked in between.'],
      ['Honest timesheets', 'Original records are kept; every adjustment has a reason and can be disputed.'],
      ['Time off and availability', 'Workers request time off and set availability; schedules warn about conflicts.'],
      ['Exports for your payroll', 'Send hours to ADP, Gusto, QuickBooks Online, Wagepoint or a spreadsheet.'],
    ],
    faq: [
      { q: 'Does Blue Collar track my plumbers’ location all day?', a: 'No. Location is captured only at clock events and compared with the job-site radius.' },
      { q: 'Can I export plumbers’ hours to QuickBooks?', a: 'Yes. Approved hours export in QuickBooks Online time-activity format, as well as ADP, Gusto, Wagepoint and a general spreadsheet.' },
    ],
  },
  {
    slug: 'hvac',
    name: 'HVAC',
    title: 'Time tracking & scheduling app for HVAC companies — Blue Collar',
    description: 'Crew scheduling, offline GPS clock-in, no-show alerts and payroll-ready timesheets for HVAC contractors and installation crews.',
    h1: 'Scheduling and time tracking for HVAC contractors',
    intro: 'Coordinate installation and service crews, get alerted when someone does not show up, and keep accurate hours for every job.',
    problems: [
      'Seasonal peaks with long days and overtime.',
      'No-shows found out only when the customer calls.',
      'Mixed crews speaking different languages.',
      'Manual overtime calculations.',
    ],
    solutions: [
      ['No-show alerts', 'Managers are told when a scheduled worker has not clocked in.'],
      ['Your overtime rules', 'Daily, weekly, both or none — calculated exactly as your company policy says.'],
      ['Six languages', 'English, Spanish, French, Punjabi, Hindi and Gujarati for the app, emails and alerts.'],
      ['Messaging and announcements', 'Reach crews instantly without SMS fees or personal phone numbers.'],
    ],
    faq: [
      { q: 'Will I know if an HVAC technician misses a shift?', a: 'Yes. If a scheduled worker has not clocked in, managers get a no-show alert, unless that person has approved time off.' },
      { q: 'Can my crew use the app in Spanish or Punjabi?', a: 'Yes. Each person picks their own language: English, Spanish, French, Punjabi, Hindi or Gujarati.' },
    ],
  },
];

export const INDUSTRY_BY_SLUG = Object.fromEntries(INDUSTRIES.map((i) => [i.slug, i]));
