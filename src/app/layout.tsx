import type { Metadata, Viewport } from 'next';
import { Fjalla_One, Geist_Mono, Archivo } from 'next/font/google';
import Shell from '@/components/Shell';
import './globals.css';
const a = Fjalla_One({ weight: '400', subsets: ['latin'], variable: '--f-h' });
const b = Geist_Mono({ subsets: ['latin'], variable: '--f-m' });
const c = Archivo({ subsets: ['latin'], variable: '--f-s' });
const base = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';
export const metadata: Metadata = {
  metadataBase: new URL(base), title: { default: 'Ali Aun — Code, quality, content', template: '%s — Ali Aun' },
  description: 'Ali Aun tests, builds and automates: web apps, email systems, AI workflows and video.',
  openGraph: { images: ['/og.jpg'], type: 'website', siteName: 'Ali Aun' }, twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#0d0d0d' };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${a.variable} ${b.variable} ${c.variable}`}><body><Shell>{children}</Shell><noscript><style>{`.intro{display:none}.li{transform:none!important}`}</style></noscript></body></html>;
}
