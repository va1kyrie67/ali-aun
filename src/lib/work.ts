export type Link = { label: string; href: string };
export type Item = { name: string; line: string; tags: string[]; img: string; links: Link[] };
export type Work = {
  slug: string; title: string; lines: string[]; tag: string; line: string; img: string;
  model: 'jar' | 'layers' | 'mailbox' | 'arm' | 'clapper'; items: Item[]; extra?: 'flow' | 'reels';
};

const SIG: Link[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/sigsignature_com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/showcase/sig-signature/' },
];

/** The five rows from the approved design. New work is folded into them, not added on top. */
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
    slug: 'web', title: 'WEB ENGINEERING', lines: ['WEB', '{ENGINEERING.}'], tag: 'Priority Plus Financial', model: 'layers',
    line: 'Fast interfaces that earn trust.', img: '/work/priority.webp',
    items: [
      { name: 'PRIORITY PLUS', line: 'Loan quotes in a few calm steps.', tags: ['Next.js', 'TypeScript', 'WCAG 2.2 AA'], img: '/work/priority.webp', links: [{ label: 'Visit site', href: 'https://priority-plus-light.vercel.app/' }] },
      { name: 'THREE STEPS', line: 'The whole loan journey on one calm page.', tags: ['UX', 'Motion'], img: '/work/steps.webp', links: [] },
    ],
  },
  {
    slug: 'email', title: 'INBOX-READY EMAILS', lines: ['INBOX', '{READY.}'], tag: 'Pro-Dent, Smart Appliance', model: 'mailbox',
    line: '29 templates. Clean in every inbox.', img: '/work/prodent.webp',
    items: [
      { name: 'PRO-DENT CLUB', line: '17 templates for dental practices.', tags: ['Outlook VML', 'ADP', 'Curve Dental'], img: '/work/prodent.webp', links: [{ label: 'Open the suite', href: 'https://prodent-lovat.vercel.app/' }] },
      { name: 'SMART APPLIANCE', line: '12 templates, from urgent call-outs to tune-ups.', tags: ['Booking', 'Lifecycle'], img: '/work/services.webp', links: [{ label: 'Open the suite', href: 'https://services-template-1w9w.vercel.app/' }] },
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
    slug: 'content', title: 'CONTENT + AI VIDEO', lines: ['CUT', 'BY {AI.}'], tag: 'Sig Signature, CrushSVG, The Nevon', model: 'clapper', extra: 'reels',
    line: 'Three brands. One hand on the edit.', img: '/work/content.webp',
    items: [
      { name: 'SIG SIGNATURE', line: 'Social channels, run daily.', tags: ['Reels', 'Carousels', 'Copy'], img: '/work/sigapp.webp', links: SIG },
      { name: 'CRUSHSVG', line: 'Developer content people save.', tags: ['Reels', 'SEO'], img: '/work/crushsvg.webp', links: [{ label: 'Instagram', href: 'https://www.instagram.com/crushsvg_net/' }, { label: 'LinkedIn', href: 'https://www.linkedin.com/company/crushsvg/' }] },
      { name: 'THE NEVON', line: 'Leadership talks, cut down to the point.', tags: ['Talking head', 'Captions', 'B-roll'], img: '/work/thenevon.webp', links: [{ label: 'thenevon.com', href: 'https://www.thenevon.com' }] },
    ],
  },
];

/** the loop, in order. tall = 9:16 */
export const REELS: { id: string; name: string; by: string; tall?: boolean }[] = [
  { id: 'rebuilt', name: 'The worst signature we made', by: 'Sig Signature' },
  { id: 'ready', name: 'Ten percent are ready', by: 'The Nevon', tall: true },
  { id: 'frog', name: 'What goes shiny?', by: 'CrushSVG' },
  { id: 'numbers', name: 'Which one do I call?', by: 'Sig Signature' },
  { id: 'star', name: 'From 1x to 16x', by: 'CrushSVG' },
  { id: 'ability', name: 'What ability is inside you?', by: 'The Nevon', tall: true },
  { id: 'cat', name: 'Pixels to one smooth line', by: 'CrushSVG' },
  { id: 'images', name: 'Images off. Who’s this?', by: 'Sig Signature' },
  { id: 'stall', name: 'The team at COMSATS', by: 'The Nevon', tall: true },
  { id: 'heart', name: 'A heart in four letters', by: 'CrushSVG' },
  { id: 'logo', name: 'Try to read this', by: 'Sig Signature' },
  { id: 'leaders', name: 'Next generation leaders', by: 'The Nevon', tall: true },
  { id: 'mushroom', name: 'Kiss cut or die cut?', by: 'CrushSVG' },
];
/** Real posting rounds, PKT */
export const ROUNDS = [
  { t: '9:00', who: 'CrushSVG + Sig Signature', n: 6 }, { t: '14:00', who: 'The Nevon', n: 6 },
  { t: '17:00', who: 'The Nevon', n: 6 }, { t: '19:00', who: 'CrushSVG + Sig Signature', n: 6 },
];
export const CONTACT = { email: 'aliaunnnn@gmail.com', linkedin: 'https://www.linkedin.com/in/ali-aun/', github: 'https://github.com/va1kyrie67' };

/** previews are 2400px wide with a 1200px version beside them */
export const pic = (src: string, sizes: string) => ({ src: src.replace('.webp', '-s.webp'), srcSet: `${src.replace('.webp', '-s.webp')} 1200w, ${src} 2400w`, sizes });
