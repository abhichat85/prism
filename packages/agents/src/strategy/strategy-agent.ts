import type { Payload } from 'payload';
import { semanticSearch } from '../embeddings/search';
import type { AgentConfigMap } from '../providers/types';
import { generateBrief } from './brief-generator';
import { type GapInput, scoreGaps } from './score';
import { type ScrapedCompetitor, scrapeCompetitorUrl } from './scrape';

interface RunArgs {
  payload: Payload;
  tenantId: string;
}

export interface StrategyScanResult {
  briefsCreated: number;
  topicsScanned: number;
  gapsFound: number;
}

interface TenantDoc {
  id: string | number;
  competitorUrls?: Array<{ url: string }>;
  agentConfig: AgentConfigMap | null;
}

export async function runStrategyScan(args: RunArgs): Promise<StrategyScanResult> {
  const { payload, tenantId } = args;

  const tenant = (await payload.findByID({
    collection: 'tenants',
    id: tenantId,
    depth: 0,
  })) as TenantDoc;

  const urls = (tenant.competitorUrls ?? []).map((c) => c.url);
  if (urls.length === 0) {
    return { briefsCreated: 0, topicsScanned: 0, gapsFound: 0 };
  }

  // 1. Scrape competitors (parallel, gracefully ignore failures)
  const scraped: ScrapedCompetitor[] = (
    await Promise.all(urls.map((u) => scrapeCompetitorUrl(u)))
  ).filter((s): s is ScrapedCompetitor => s !== null);

  // 2. Build candidate topics from scraped data (use h1 || title)
  const topicMap = new Map<string, ScrapedCompetitor[]>();
  for (const s of scraped) {
    const topic = (s.h1 || s.title).trim();
    if (!topic) continue;
    const existing = topicMap.get(topic) ?? [];
    existing.push(s);
    topicMap.set(topic, existing);
  }

  // 3. Get top-similarity per topic
  const gapInputs: GapInput[] = [];
  for (const [topic, sources] of topicMap) {
    const results = await semanticSearch({
      payload,
      query: topic,
      tenantId,
      limit: 1,
    });
    const topSimilarity = results[0]?.score ?? 0;
    gapInputs.push({
      topic,
      topSimilarity,
      competitorFrequency: sources.length,
      performanceProxy: 0, // performance integration kept simple here; future: query content_performance
    });
  }

  // 4. Score and pick top gaps
  const gaps = scoreGaps({ topics: gapInputs });

  // 5. Generate briefs and create them
  let briefsCreated = 0;
  for (const gap of gaps) {
    const sources = topicMap.get(gap.topic) ?? [];
    const generated = await generateBrief({
      gap,
      scrapedCompetitors: sources,
      tenantConfig: tenant.agentConfig,
    });

    await payload.create({
      collection: 'content-briefs',
      data: {
        title: generated.title,
        topic: generated.topic,
        targetCollection: 'posts',
        keywords: generated.keywords.map((keyword) => ({ keyword })),
        targetAudience: generated.targetAudience,
        tone: generated.tone,
        outline: outlineToLexical(generated.outlineH2s),
        status: 'suggested',
        source: 'strategy_agent',
        performanceContext: {
          gapScore: gap.gapScore,
          topSimilarity: gap.topSimilarity,
          competitorFrequency: gap.competitorFrequency,
          sources: sources.map((s) => s.url),
        },
        tenant: tenantId,
      } as never,
    });
    briefsCreated++;
  }

  return {
    briefsCreated,
    topicsScanned: topicMap.size,
    gapsFound: gaps.length,
  };
}

function outlineToLexical(h2s: string[]): unknown {
  return {
    root: {
      type: 'root',
      version: 1,
      format: '',
      indent: 0,
      direction: 'ltr',
      children: h2s.map((text) => ({
        type: 'heading',
        tag: 'h2',
        version: 1,
        format: '',
        indent: 0,
        direction: 'ltr',
        children: [
          {
            type: 'text',
            version: 1,
            format: 0,
            detail: 0,
            mode: 'normal',
            style: '',
            text,
          },
        ],
      })),
    },
  };
}
