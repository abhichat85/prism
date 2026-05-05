export interface GapInput {
  topic: string;
  topSimilarity: number; // 0..1, max cosine similarity vs existing content
  competitorFrequency: number; // count of competitor URLs covering this topic
  performanceProxy: number; // 0..1 normalised performance signal
}

export interface ScoredGap extends GapInput {
  gapScore: number;
}

const GAP_THRESHOLD = 0.55;
const TOP_N = 5;

export function scoreGaps(args: { topics: GapInput[] }): ScoredGap[] {
  const eligible = args.topics.filter((t) => t.topSimilarity < GAP_THRESHOLD);

  const scored: ScoredGap[] = eligible.map((t) => {
    const freqNormalized = Math.min(t.competitorFrequency / 5, 1);
    const gapScore =
      0.5 * (1 - t.topSimilarity) +
      0.3 * freqNormalized +
      0.2 * Math.max(0, Math.min(1, t.performanceProxy));
    return { ...t, gapScore };
  });

  scored.sort((a, b) => b.gapScore - a.gapScore);
  return scored.slice(0, TOP_N);
}
