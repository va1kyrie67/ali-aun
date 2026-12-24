import type { MetadataRoute } from 'next';
import { WORK } from '@/lib/work';
const base = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'localhost:3000'}`;
export default function sitemap(): MetadataRoute.Sitemap { return ['', ...WORK.map((w) => `/work/${w.slug}`)].map((p) => ({ url: base + p })); }
