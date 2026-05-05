/**
 * Utility for managing headline A/B test variants on Posts.
 */

export interface HeadlineVariant {
  title: string;
  score: number;
  isWinner: boolean;
  impressions: number;
  clicks: number;
}

/**
 * Determine if a variant should be declared winner based on statistical significance.
 * Simple rule: ≥ 1000 impressions AND ≥ 10% higher CTR than current winner.
 */
export function shouldDeclareWinner(
  variants: HeadlineVariant[],
  minImpressions = 1000,
  minCtrAdvantage = 0.10,
): HeadlineVariant | null {
  if (variants.length < 2) return null;

  const withCtr = variants
    .filter((v) => v.impressions >= minImpressions)
    .map((v) => ({
      ...v,
      ctr: v.impressions > 0 ? v.clicks / v.impressions : 0,
    }));

  if (withCtr.length < 2) return null;

  // Sort by CTR descending
  withCtr.sort((a, b) => b.ctr - a.ctr);

  const best = withCtr[0]!;
  const secondBest = withCtr[1]!;

  // Check if best has sufficient advantage
  if (secondBest.ctr === 0) return best;
  const advantage = (best.ctr - secondBest.ctr) / secondBest.ctr;

  if (advantage >= minCtrAdvantage) {
    return best;
  }

  return null;
}

/**
 * Pick which variant to serve for A/B testing (simple random split).
 */
export function pickVariantForVisitor(variants: HeadlineVariant[]): HeadlineVariant {
  if (variants.length === 0) throw new Error('No variants available');
  if (variants.length === 1) return variants[0]!;

  // If there's a declared winner, always serve it
  const winner = variants.find((v) => v.isWinner);
  if (winner) return winner;

  // Random split among non-winner variants
  const index = Math.floor(Math.random() * variants.length);
  return variants[index]!;
}
