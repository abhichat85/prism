/**
 * Praxiom Pulse fonts.
 *
 * Three families loaded via next/font/google with separate CSS variables:
 *   --font-display  → Outfit (headings, UI labels, KPI numbers)
 *   --font-body     → Inter (body, paragraphs, table content)
 *   --font-mono     → JetBrains Mono (code, IDs, tabular numbers)
 *
 * Apps spread `pulseFonts.className` onto <html> to set all three variables at once.
 */

import { Outfit, Inter, JetBrains_Mono } from 'next/font/google';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const pulseFonts = {
  /** Spread onto <html> to set all three CSS variables. */
  className: `${outfit.variable} ${inter.variable} ${jetbrainsMono.variable}`,
  /** Individual font objects, in case a component needs the className for a specific family. */
  outfit,
  inter,
  jetbrainsMono,
};
