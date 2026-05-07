import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}

type ButtonElProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };
type AnchorElProps = CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string };

export type ButtonProps = ButtonElProps | AnchorElProps;

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-indigo text-white hover:bg-indigo-hover',
  ghost:   'bg-surface-2 text-text-2 border border-[var(--pulse-border)] hover:bg-surface-3 hover:text-text-1',
  outline: 'bg-transparent text-indigo border border-[var(--pulse-indigo-border)] hover:bg-[var(--pulse-indigo-dim)]',
};

const SIZES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-[6px]',
  md: 'px-5 py-2.5 text-sm rounded-[8px]',
  lg: 'px-7 py-3.5 text-base rounded-[10px]',
};

const BASE = 'inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo/60';

export function Button(props: ButtonProps) {
  const { children, variant = 'primary', size = 'md', className = '' } = props;
  const cls = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();

  if ('href' in props && props.href) {
    const { href, variant: _v, size: _s, className: _c, children: _ch, ...rest } = props;
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, href: _h, ...rest } = props as ButtonElProps;
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
