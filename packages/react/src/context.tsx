'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { createPrismClient, type PrismClientOptions } from '@prism/core';

type PrismClient = ReturnType<typeof createPrismClient>;

interface PrismContextValue {
  client: PrismClient;
}

const Context = createContext<PrismContextValue | null>(null);

export function PrismProvider({
  children,
  config,
}: {
  children: React.ReactNode;
  config: PrismClientOptions;
}) {
  const client = useMemo(() => createPrismClient(config), [config]);
  return <Context.Provider value={{ client }}>{children}</Context.Provider>;
}

export function usePrismContext(): PrismContextValue {
  const ctx = useContext(Context);
  if (!ctx) {
    throw new Error('usePrismContext must be used within a PrismProvider');
  }
  return ctx;
}
