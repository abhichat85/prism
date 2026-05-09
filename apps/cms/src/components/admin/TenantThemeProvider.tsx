'use client';

import React from 'react';

export interface TenantThemeProps {
  brandColor?: string;
  logoUrl?: string;
  tenantName?: string;
}

/**
 * Convert hex color (#rrggbb) to HSL values.
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;

  // The regex above guarantees three capture groups when result is non-null.
  const r = parseInt(result[1]!, 16) / 255;
  const g = parseInt(result[2]!, 16) / 255;
  const b = parseInt(result[3]!, 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) return { h: 0, s: 0, l };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;

  return { h: h * 360, s, l };
}

/**
 * Convert HSL values back to hex string.
 */
export function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h / 360 + 1 / 3);
    g = hue2rgb(p, q, h / 360);
    b = hue2rgb(p, q, h / 360 - 1 / 3);
  }

  const toHex = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Generate CSS custom properties from a brand color.
 */
export function generateThemeVars(brandColor: string): Record<string, string> {
  const hsl = hexToHsl(brandColor);
  if (!hsl) return {};

  const { h, s, l } = hsl;
  return {
    '--prism-brand': brandColor,
    '--prism-brand-light': hslToHex(h, s, Math.min(l + 0.15, 0.95)),
    '--prism-brand-lighter': hslToHex(h, s, Math.min(l + 0.3, 0.97)),
    '--prism-brand-dark': hslToHex(h, s, Math.max(l - 0.15, 0.05)),
    '--prism-brand-darker': hslToHex(h, s, Math.max(l - 0.3, 0.03)),
    '--prism-brand-h': String(Math.round(h)),
    '--prism-brand-s': `${Math.round(s * 100)}%`,
    '--prism-brand-l': `${Math.round(l * 100)}%`,
  };
}

/**
 * Client component that injects tenant branding as CSS custom properties.
 * Mount in the admin layout to white-label the interface per tenant.
 */
export const TenantThemeProvider: React.FC<TenantThemeProps> = ({
  brandColor,
  logoUrl,
  tenantName,
}) => {
  if (!brandColor) return null;

  const vars = generateThemeVars(brandColor);
  if (Object.keys(vars).length === 0) return null;

  const cssText = `:root {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cssText }} />
      {logoUrl && (
        <style
          dangerouslySetInnerHTML={{
            __html: `.prism-admin-logo { background-image: url('${logoUrl}'); background-size: contain; background-repeat: no-repeat; }`,
          }}
        />
      )}
      {tenantName && <meta name="prism-tenant" content={tenantName} />}
    </>
  );
};

export default TenantThemeProvider;
