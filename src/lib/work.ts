export type Link = { label: string; href: string };
export type Item = { name: string; line: string; tags: string[]; img: string; links: Link[] };
export type Work = {
  slug: string; title: string; lines: string[]; tag: string; line: string; img: string;
  model: 'shield' | 'browser' | 'mail' | 'bot' | 'play'; items: Item[]; extra?: 'flow' | 'reels';
};

const SIG: Link[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/sigsignature_com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/showcase/sig-signature/' },
];

/** The five rows from the approved design. New work is folded into them, not added on top. */
export const WORK: Work[] = [
  {
    slug: 'quality', title: 'QUALITY FIRST', lines: ['QUALITY', '{FIRST.}'], tag: 'Sig Signature, CrushSVG', model: 'shield',
    line: 'I break products before users can.', img: '/work/sigsignature.webp',
    items: [
      { name: 'SIG SIGNATURE', line: 'Tested end to end: editor, live preview, one-click export.', tags: ['Functional', 'Cross-client', 'API'], img: '/work/sigsignature.webp', links: [{ label: 'sigsignature.com', href: 'https://sigsignature.com' }] },
      { name: 'CRUSHSVG', line: 'Playwright suite across four vector engines.', tags: ['Playwright', 'XSS checks', 'Rate limits'], img: '/work/crushsvg.webp', links: [{ label: 'crushsvg.net', href: 'https://www.crushsvg.net' }] },
      { name: 'THE NEVON', line: 'Seven routes and a 16-section policy, audited before launch.', tags: ['Compliance', 'Accessibility'], img: '/work/thenevon.webp', links: [{ label: 'thenevon.com', href: 'https://www.thenevon.com' }] },
    ],
  },
  {
    slug: 'web', title: 'WEB ENGINEERING', lines: ['WEB', '{ENGINEERING.}'], tag: 'Priority Plus Financial', model: 'browser',
    line: 'Fast interfaces that earn trust.', img: '/work/priority_light.webp',
    items: [
      { name: 'PRIORITY PLUS', line: 'Loan quotes in a few calm steps.', tags: ['Next.js', 'TypeScript', 'WCAG 2.2 AA'], img: '/work/priority_light.webp', links: [{ label: 'Visit site', href: 'https://priority-plus-light.vercel.app/' }] },
      { name: 'AFTER DARK', line: 'The same platform, rebuilt for night.', tags: ['Motion', 'Sliders'], img: '/work/priority_dark.webp', links: [] },
    ],
  },
  {
    slug: 'email', title: 'INBOX-READY EMAILS', lines: ['INBOX', '{READY.}'], tag: 'Pro-Dent, Smart Appliance', model: 'mail',
    line: '29 templates. Clean in every inbox.', img: '/work/prodent.webp',
    items: [
      { name: 'PRO-DENT CLUB', line: '17 templates for dental practices.', tags: ['Outlook VML', 'ADP', 'Curve Dental'], img: '/work/prodent.webp', links: [{ label: 'Open the suite', href: 'https://prodent-lovat.vercel.app/' }] },
      { name: 'SMART APPLIANCE', line: '12 templates, from urgent call-outs to tune-ups.', tags: ['Booking', 'Lifecycle'], img: '/work/services.webp', links: [{ label: 'Open the suite', href: 'https://services-template-1w9w.vercel.app/' }] },
    ],
  },
  {
    slug: 'automation', title: 'AI AUTOMATION', lines: ['RUNS', 'WITHOUT', '{ME.}'], tag: 'Post creation and scheduling', model: 'bot', extra: 'flow',
    line: 'Posts get made, scheduled and shared on their own.', img: '/work/n8n_pipeline.webp',
    items: [
      { name: 'LINK WATCHDOG', line: 'Spots every new post and drops it in Slack.', tags: ['n8n', 'Slack'], img: '/work/watchdog.webp', links: [] },
      { name: 'OUTREACH ENGINE', line: '900 verified pitches a day, three engines.', tags: ['n8n', 'Gmail', 'Zoho'], img: '/work/leads_outreach_engine.webp', links: [] },
      { name: 'SLACK AGENT', line: 'Ask it. It reads, replies and follows up.', tags: ['Gemini', 'Bolt'], img: '/work/gemini_slack_agent.webp', links: [] },
    ],
  },
  {
    slug: 'content', title: 'CONTENT + AI VIDEO', lines: ['CUT', 'BY {AI.}'], tag: 'Sig Signature, CrushSVG, The Nevon', model: 'play', extra: 'reels',
    line: 'Three brands. One hand on the edit.', img: '/reels/rebuilt.jpg',
    items: [
      { name: 'SIG SIGNATURE', line: 'Social channels, run daily.', tags: ['Reels', 'Carousels', 'Copy'], img: '/work/sigsignature.webp', links: SIG },
      { name: 'CRUSHSVG', line: 'Developer content people save.', tags: ['Reels', 'SEO'], img: '/work/crushsvg.webp', links: [{ label: 'Instagram', href: 'https://www.instagram.com/crushsvg_net/' }, { label: 'LinkedIn', href: 'https://www.linkedin.com/company/crushsvg/' }] },
    ],
  },
];

export const REELS = [
  { id: 'rebuilt', name: 'The worst signature we made' },
  { id: 'numbers', name: 'Which one do I call?' },
  { id: 'images', name: 'Images off. Who’s this?' },
  { id: 'logo', name: 'Try to read this' },
];
/** Real posting rounds, PKT */
export const ROUNDS = [
  { t: '9:00', who: 'CrushSVG + Sig Signature', n: 6 }, { t: '14:00', who: 'The Nevon', n: 6 },
  { t: '17:00', who: 'The Nevon', n: 6 }, { t: '19:00', who: 'CrushSVG + Sig Signature', n: 6 },
];
export const CONTACT = { email: 'aliaunnnn@gmail.com', linkedin: 'https://www.linkedin.com/in/ali-aun/', github: 'https://github.com/va1kyrie67' };

/** where a preview is anchored when cropped; shared by row, transition and page so nothing jumps */
export const focus = (img: string) => (/n8n/.test(img) ? '50% 0' : '0 0');
