import { ProductFamilyStrip } from '@/components/layout/ProductFamilyStrip';
import { Hero } from '@/components/sections/Hero';
import { PainPoints } from '@/components/sections/PainPoints';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { AgentPipeline } from '@/components/sections/AgentPipeline';
import { WhileYouSleep } from '@/components/sections/WhileYouSleep';
import { TheNumbers } from '@/components/sections/TheNumbers';
import { FirstWeek } from '@/components/sections/FirstWeek';
import { BentoFeatures } from '@/components/sections/BentoFeatures';
import { BeforeAfter } from '@/components/sections/BeforeAfter';
import { Testimonials } from '@/components/sections/Testimonials';
import { LiveWidget, type LiveWidgetPost } from '@/components/sections/LiveWidget';
import { PersonaTabs } from '@/components/sections/PersonaTabs';
import { PricingPreview } from '@/components/sections/PricingPreview';
import { CtaBand } from '@/components/sections/CtaBand';
import { prism } from '@/lib/prism-client';

export const revalidate = 60;

async function fetchLatestPosts(): Promise<LiveWidgetPost[]> {
  try {
    const result = await prism.posts.list({ limit: 3, sort: '-publishedAt' });
    return result.docs.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      publishedAt: p.publishedAt,
      readingTime: p.readingTime,
    }));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const posts = await fetchLatestPosts();
  return (
    <>
      <ProductFamilyStrip active="prism" />
      <Hero />
      <PainPoints />
      <ClientLogos />
      <AgentPipeline />
      <WhileYouSleep />
      <TheNumbers />
      <FirstWeek />
      <BentoFeatures />
      <BeforeAfter />
      <Testimonials />
      <LiveWidget posts={posts} />
      <PersonaTabs />
      <PricingPreview />
      <CtaBand />
    </>
  );
}
