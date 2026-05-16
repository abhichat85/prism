'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { switchTenantAction } from './tenant-actions';

type TenantOption = { id: number; name: string; slug: string };

export function TenantSwitcher({
  tenantName = 'My workspace',
  tenantInitial = 'M',
  tenants = [],
  currentTenantId,
}: {
  tenantName?: string;
  tenantInitial?: string;
  tenants?: TenantOption[];
  currentTenantId?: number;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const handleSwitch = (tenantId: number) => {
    if (tenantId === currentTenantId) {
      setOpen(false);
      return;
    }
    startTransition(async () => {
      await switchTenantAction(tenantId);
    });
  };

  const hasMutipleTenants = tenants.length > 1;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        className="dash-tenant-switcher"
        aria-label="Switch tenant"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => hasMutipleTenants && setOpen((prev) => !prev)}
        style={{ cursor: hasMutipleTenants ? 'pointer' : 'default' }}
      >
        <span className="dash-tenant-switcher__avatar">{tenantInitial}</span>
        <span className="dash-tenant-switcher__name">{tenantName}</span>
        {hasMutipleTenants && (
          <span
            className="dash-tenant-switcher__chevron"
            aria-hidden
            style={{
              transform: open ? 'rotate(180deg)' : undefined,
              transition: 'transform 150ms ease',
            }}
          >
            &#8964;
          </span>
        )}
      </button>

      {open && hasMutipleTenants && (
        <div
          role="listbox"
          aria-label="Select tenant"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 50,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 8px 24px rgba(0,0,0,.35)',
            overflow: 'hidden',
            maxHeight: 260,
            overflowY: 'auto',
          }}
        >
          {tenants.map((t) => {
            const isActive = t.id === currentTenantId;
            return (
              <button
                key={t.id}
                type="button"
                role="option"
                aria-selected={isActive}
                disabled={isPending}
                onClick={() => handleSwitch(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '8px 12px',
                  border: 'none',
                  background: isActive ? 'var(--surface-3)' : 'transparent',
                  color: 'inherit',
                  fontFamily: 'inherit',
                  cursor: isPending ? 'wait' : 'pointer',
                  textAlign: 'left',
                  fontSize: 12,
                  transition: 'background 100ms ease',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'var(--surface-3)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 'var(--radius-md)',
                    background: isActive ? 'var(--accent-soft)' : 'var(--surface-3)',
                    color: isActive ? 'var(--accent-glow)' : 'var(--text-3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {t.name.charAt(0).toUpperCase()}
                </span>
                <span
                  style={{
                    flex: 1,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? 'var(--text-1)' : 'var(--text-2)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t.name}
                </span>
                {isActive && (
                  <span style={{ color: 'var(--accent-glow)', fontSize: 12 }} aria-hidden>
                    &#10003;
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
