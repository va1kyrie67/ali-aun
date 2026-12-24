import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import WorkPage from '@/components/WorkPage';
import { WORK } from '@/lib/work';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => WORK.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, w = WORK.find((x) => x.slug === slug); return w ? { title: w.title.toLowerCase().replace(/^./, (c) => c.toUpperCase()), description: w.line } : {}; }
export default async function Page({ params }: P) { const { slug } = await params; if (!WORK.some((w) => w.slug === slug)) notFound(); return <WorkPage key={slug} slug={slug} />; }
