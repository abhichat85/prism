import type { ReactNode } from 'react';

type Crumb = { label: string; href?: string };

type TopbarProps = {
  crumbs?: Crumb[];
  title?: string;
  meta?: string;
  actions?: ReactNode;
};

/**
 * Topbar: breadcrumbs / title / metadata on the left, action buttons on the right.
 * Used at the top of every operator screen.
 */
export function Topbar({ crumbs, title, meta, actions }: TopbarProps) {
  return (
    <header className="dash-topbar">
      <div className="dash-topbar__left">
        {crumbs && crumbs.length > 0 && (
          <div className="dash-topbar__crumbs">
            {crumbs.map((c, i) => (
              <span key={i}>
                {i > 0 && <span className="dash-topbar__crumb-sep"> / </span>}
                <span className={i === crumbs.length - 1 ? 'is-current' : ''}>{c.label}</span>
              </span>
            ))}
          </div>
        )}
        {title && <h1 className="dash-topbar__title">{title}</h1>}
        {meta && <div className="dash-topbar__meta">{meta}</div>}
      </div>
      {actions && <div className="dash-topbar__actions">{actions}</div>}
    </header>
  );
}
