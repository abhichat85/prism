import * as cheerio from 'cheerio';

export interface ScrapedCompetitor {
  url: string;
  title: string;
  h1: string;
  firstParagraph: string;
}

const TIMEOUT_MS = 10_000;

export async function scrapeCompetitorUrl(url: string): Promise<ScrapedCompetitor | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; PrismStrategyBot/1.0)' },
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $ = cheerio.load(html);

    return {
      url,
      title: ($('title').first().text() || '').trim(),
      h1: ($('h1').first().text() || '').trim(),
      firstParagraph: ($('p').first().text() || '').trim(),
    };
  } catch {
    return null;
  }
}
