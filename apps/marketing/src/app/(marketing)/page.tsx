import { ProductFamilyStrip } from '@/components/layout/ProductFamilyStrip';
import { Hero } from '@/components/sections/Hero';
import { SocialProofStrip } from '@/components/sections/SocialProofStrip';
import { FeaturesGrid } from '@/components/sections/FeaturesGrid';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { LiveWidget, type LiveWidgetPost } from '@/components/sections/LiveWidget';
import { Testimonials } from '@/components/sections/Testimonials';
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
    // PRISM unavailable — gracefully empty (still a working page)
    return [];
  }
}

export default async function HomePage() {
  const posts = await fetchLatestPosts();

  return (
    <>
      <ProductFamilyStrip active="prism" />
      <Hero />
      <SocialProofStrip />
      <FeaturesGrid />
      <HowItWorks />
      <LiveWidget posts={posts} />
      <Testimonials />
      <CtaBand />
    </>
  );
}
