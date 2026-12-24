export type Link = { label: string; href: string };
export type Item = {
  name: string; line: string; tags: string[]; img: string; links: Link[]; lines?: string[];
  /** real emails, one array per column */ mails?: string[][];
  /** the same view in both themes: /work/dark-*, /work/light-* */ skins?: string[];
  pics?: string[];
};
export type Clip = { id: string; name: string; by: string; tall?: boolean };
export type Strip = { lines: string[]; line: string; links: Link[]; clips: Clip[]; back?: boolean };
export type Work = {
  slug: string; title: string; lines: string[]; tag: string; line: string; img: string;
  model: 'jar' | 'layers' | 'mailbox' | 'arm' | 'clapper'; items: Item[]; extra?: 'flow'; strips?: Strip[];
};

const SIG: Link[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/sigsignature_com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/showcase/sig-signature/' },
];

const SR = 'Sig Signature', CR = 'CrushSVG', NV = 'The Nevon';
export const BRAND: Clip[] = [
  { id: 'rebuilt', name: 'The worst signature we made', by: SR }, { id: 'frog', name: 'What goes shiny?', by: CR },
  { id: 'numbers', name: 'Which one do I call?', by: SR }, { id: 'star', name: 'From 1x to 16x', by: CR },
  { id: 'images', name: 'Images off. Who’s this?', by: SR }, { id: 'cat', name: 'Pixels to one smooth line', by: CR },
  { id: 'logo', name: 'Try to read this', by: SR }, { id: 'heart', name: 'A heart in four letters', by: CR }, { id: 'mushroom', name: 'Kiss cut or die cut?', by: CR },
];
export const ANIMATED: Clip[] = [
  { id: 'hero', name: 'Choose your hero', by: NV, tall: true }, { id: 'climb', name: 'The climb', by: NV, tall: true },
  { id: 'forge', name: 'Degree vs skills', by: NV, tall: true }, { id: 'ninety', name: 'Day 1 to day 90', by: NV, tall: true },
  { id: 'shortcut', name: 'The shortcut road', by: NV, tall: true }, { id: 'gate', name: 'Six questions at the gate', by: NV, tall: true },
  { id: 'fair', name: 'Job fair quest', by: NV, tall: true }, { id: 'maze', name: 'The eight year maze', by: NV, tall: true },
];
export const REAL: Clip[] = [
  { id: 'ready', name: 'Ten percent are ready', by: NV, tall: true }, { id: 'network', name: 'A room full of students', by: NV, tall: true },
  { id: 'ability', name: 'What ability is inside you?', by: NV, tall: true }, { id: 'gap', name: 'The gap', by: NV, tall: true },
  { id: 'leaders', name: 'Next generation leaders', by: NV, tall: true }, { id: 'degree', name: 'After the degree', by: NV, tall: true },
  { id: 'stall', name: 'The team at COMSATS', by: NV, tall: true }, { id: 'ai', name: 'AI entrepreneurship', by: NV, tall: true },
];
/** the home strip: brand clips with animated and real edits in between */
export const REELS: Clip[] = BRAND.flatMap((c, i) => [c, ...(i % 2 ? [REAL[i - 1]] : [ANIMATED[i / 2]])]);

/** The five rows from the approved design. Each opens a page about that one thing only. */
export const WORK: Work[] = [
  {
    slug: 'quality', title: 'QUALITY FIRST', lines: ['QUALITY', '{FIRST.}'], tag: 'Sig Signature, CrushSVG', model: 'jar',
    line: 'I break products before users can.', img: '/work/sigsignature.webp',
    items: [
      { name: 'SIG SIGNATURE', line: 'Tested end to end: editor, live preview, one-click export.', tags: ['Functional', 'Cross-client', 'API'], img: '/work/sigsignature.webp', links: [{ label: 'sigsignature.com', href: 'https://sigsignature.com' }] },
      { name: 'CRUSHSVG', line: 'Playwright suite across four vector engines.', tags: ['Playwright', 'XSS checks', 'Rate limits'], img: '/work/crushsvg.webp', links: [{ label: 'crushsvg.net', href: 'https://www.crushsvg.net' }] },
      { name: 'THE NEVON', line: 'Seven routes and a 16-section policy, audited before launch.', tags: ['Compliance', 'Accessibility'], img: '/work/thenevon.webp', links: [{ label: 'thenevon.com', href: 'https://www.thenevon.com' }] },
    ],
  },
  {
    slug: 'web', title: 'WEB ENGINEERING', lines: ['WEB', '{ENGINEERING.}'], tag: 'Priority Plus, my portfolio', model: 'layers',
    line: 'Fast interfaces that earn trust.', img: '/work/web.webp',
    items: [
      { name: 'PRIORITY PLUS', lines: ['ONE SITE.', 'TWO {SKINS.}'], line: 'Priority Plus Financial, built in black and in light. Slide across to compare.', tags: ['Next.js', 'TypeScript', 'WCAG 2.2 AA'], img: '/work/dark-hero.webp', skins: ['hero', 'save', 'ten'], links: [{ label: 'Open the light one', href: 'https://priority-plus-light.vercel.app/' }] },
      { name: 'MY PORTFOLIO', lines: ['MY LAST', '{PORTFOLIO.}'], line: 'The black one, before this. Every project in its own pinned case.', tags: ['Next.js', 'Three.js', 'GSAP'], img: '/work/ali-0.webp', pics: ['/work/ali-0.webp', '/work/ali-1.webp', '/work/ali-2.webp'], links: [{ label: 'ali-aun.vercel.app', href: 'https://ali-aun.vercel.app/' }] },
    ],
  },
  {
    slug: 'email', title: 'INBOX-READY EMAILS', lines: ['INBOX', '{READY.}'], tag: 'Pro-Dent, Smart Appliance, CEO Standard', model: 'mailbox',
    line: 'One system per brand. Clean in every inbox.', img: '/work/email.webp',
    items: [
      { name: 'PRO-DENT CLUB', lines: ['PRO-DENT', '{CLUB.}'], line: 'Onboarding, partner launches and savings reports for dental practices.', tags: ['Outlook VML', 'GoHighLevel'], img: '/work/prodent.webp', mails: [['pd-spotlight', 'pd-staples'], ['pd-welcome', 'pd-curve'], ['pd-order', 'pd-work']], links: [{ label: 'Open the suite', href: 'https://prodent-lovat.vercel.app/' }] },
      { name: 'SMART APPLIANCE', lines: ['SMART', '{APPLIANCE.}'], line: 'Home repair, from seasonal offers to tomorrow’s open slots.', tags: ['Booking', 'Lifecycle', 'Promo'], img: '/work/services.webp', mails: [['sa-tuneup', 'sa-tomorrow'], ['sa-near', 'sa-savings'], ['sa-seasonal', 'sa-checkin']], links: [{ label: 'Open the suite', href: 'https://services-template-1w9w.vercel.app/' }] },
      { name: 'THE CEO STANDARD', lines: ['THE CEO', '{STANDARD.}'], line: 'Quiet, executive letters for founders who want to step back.', tags: ['Advisory', 'Editorial'], img: '/work/email.webp', mails: [['ceo-run'], ['ceo-letter'], ['ceo-years'], ['ceo-shifts']], links: [] },
      { name: 'SIG SIGNATURE', lines: ['SIG', '{SIGNATURE.}'], line: 'The full marketing flow: welcome, activate, win back, announce.', tags: ['CRM flows', 'Klaviyo'], img: '/work/sigsignature.webp', mails: [['sig-welcome', 'sig-habit'], ['sig-activate', 'sig-studio'], ['sig-iphone', 'sig-broken']], links: [{ label: 'sigsignature.com', href: 'https://sigsignature.com' }] },
      { name: 'AND THE REST', lines: ['AND THE', '{REST.}'], line: 'The Nevon, Puzzroo, LonRes and an invoice app.', tags: ['Newsletters', 'Verification', 'Resets'], img: '/work/email.webp', mails: [['mix-nevon', 'mix-puzzroo'], ['mix-lonres'], ['mix-reset', 'mix-discover']], links: [] },
    ],
  },
  {
    slug: 'automation', title: 'AI AUTOMATION', lines: ['RUNS', 'WITHOUT', '{ME.}'], tag: 'Post creation and scheduling', model: 'arm', extra: 'flow',
    line: 'Posts get made, scheduled and shared on their own.', img: '/work/pipeline.webp',
    items: [
      { name: 'LINK WATCHDOG', line: 'Spots every new post and drops it in Slack.', tags: ['n8n', 'Slack'], img: '/work/watchdog.webp', links: [] },
      { name: 'OUTREACH ENGINE', line: '900 verified pitches a day, three engines.', tags: ['n8n', 'Gmail', 'Zoho'], img: '/work/outreach.webp', links: [] },
      { name: 'SLACK AGENT', line: 'Ask it. It reads, replies and follows up.', tags: ['Gemini', 'Bolt'], img: '/work/agent.webp', links: [] },
    ],
  },
  {
    slug: 'content', title: 'CONTENT + AI VIDEO', lines: ['CUT', 'BY {AI.}'], tag: 'Sig Signature, CrushSVG, The Nevon', model: 'clapper',
    line: 'Three brands. One hand on the edit.', img: '/work/content.webp', items: [],
    strips: [
      { lines: ['BRAND', '{REELS.}'], line: 'Sig Signature and CrushSVG, made to stop a thumb.', links: [{ label: 'Sig Signature', href: SIG[0].href }, { label: 'CrushSVG', href: 'https://www.instagram.com/crushsvg_net/' }], clips: BRAND },
      { lines: ['FULLY', '{ANIMATED.}'], line: 'Little game worlds for The Nevon. No camera at all.', links: [], clips: ANIMATED, back: true },
      { lines: ['REAL PEOPLE.', '{REAL EDITS.}'], line: 'Leadership talks, cut down to the point.', links: [{ label: 'thenevon.com', href: 'https://www.thenevon.com' }], clips: REAL },
    ],
  },
];

/** Real posting rounds, PKT */
export const ROUNDS = [
  { t: '9:00', who: 'CrushSVG + Sig Signature', n: 6 }, { t: '14:00', who: 'The Nevon', n: 6 },
  { t: '17:00', who: 'The Nevon', n: 6 }, { t: '19:00', who: 'CrushSVG + Sig Signature', n: 6 },
];
export const CONTACT = { email: 'aliaunnnn@gmail.com', linkedin: 'https://www.linkedin.com/in/ali-aun/', github: 'https://github.com/va1kyrie67' };

/** previews are 2400px wide with a 1200px version beside them */
export const pic = (src: string, sizes: string) => ({ src: src.replace('.webp', '-s.webp'), srcSet: `${src.replace('.webp', '-s.webp')} 1200w, ${src} 2400w`, sizes });
