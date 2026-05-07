type Product = 'praxiom' | 'polaris' | 'pulse' | 'pylon' | 'prism';

const PRODUCTS: Array<{ id: Product; name: string; href: string }> = [
  { id: 'praxiom', name: 'Praxiom', href: 'https://www.praxiomai.xyz' },
  { id: 'polaris', name: 'Polaris', href: 'https://polaris.praxiomai.xyz' },
  { id: 'pulse',   name: 'Pulse',   href: 'https://pulse.praxiomai.xyz' },
  { id: 'pylon',   name: 'Pylon',   href: 'https://pylon.praxiomai.xyz' },
  { id: 'prism',   name: 'Prism',   href: 'https://prism.praxiomai.xyz' },
];

export interface ProductFamilyStripProps {
  active: Product;
}

export function ProductFamilyStrip({ active }: ProductFamilyStripProps) {
  return (
    <div className="bg-surface-1 border-b border-[var(--pulse-border)] px-10 py-3 flex items-center gap-2 overflow-x-auto">
      <span className="text-[10px] text-text-3 uppercase tracking-wider mr-2 whitespace-nowrap">
        Praxiom Suite
      </span>
      {PRODUCTS.map((p) => {
        const isActive = p.id === active;
        return (
          <a
            key={p.id}
            href={p.href}
            data-product={p.id}
            data-active={isActive}
            className={[
              'text-[11px] font-semibold px-3 py-1 rounded-full border whitespace-nowrap transition-colors',
              isActive
                ? 'text-indigo bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]'
                : 'text-text-3 bg-surface-2 border-[var(--pulse-border)] hover:text-text-2',
            ].join(' ')}
          >
            {p.name}
            {isActive ? ' ←' : ''}
          </a>
        );
      })}
    </div>
  );
}
