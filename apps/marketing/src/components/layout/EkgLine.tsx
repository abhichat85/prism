export interface EkgLineProps {
  animate?: boolean;
  className?: string;
}

const EKG_PATH =
  'M0,40 L120,40 L140,40 L155,12 L170,68 L185,12 L200,68 L215,40 ' +
  'L260,40 L275,20 L285,60 L295,40 L400,40 L415,15 L425,65 L435,40 ' +
  'L600,40 L610,30 L620,50 L630,40 L750,40 L760,8 L772,72 L784,8 ' +
  'L796,72 L808,40 L900,40 L910,28 L918,52 L926,40 L1100,40 ' +
  'L1115,18 L1128,62 L1141,18 L1154,62 L1167,40 L1400,40';

/**
 * The PULSE brand element — an EKG/heartbeat trace that draws in on mount.
 * Used in the hero and to anchor the visual rhythm across sections.
 */
export function EkgLine({ animate = true, className = '' }: EkgLineProps) {
  return (
    <svg
      className={`w-full h-20 opacity-40 ${className}`}
      viewBox="0 0 1400 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={EKG_PATH}
        fill="none"
        stroke="var(--color-indigo)"
        strokeWidth="1.5"
        className={animate ? 'ekg-draw' : ''}
      />
    </svg>
  );
}
