'use client';

import React, { createContext, useContext } from 'react';
import type { PrismClientOptions } from '@prism/core';
import { createPrismClient } from '@prism/core';

type PrismClient = ReturnType<typeof createPrismClient>;

const PrismContext = createContext<PrismClient | null>(null);

export function PrismProvider({
  children,
  config,
}: {
  children: React.ReactNode;
  config: PrismClientOptions;
}) {
  const client = React.useMemo(() => createPrismClient(config), [config]);
  return <PrismContext.Provider value={client}>{children}</PrismContext.Provider>;
}

export function usePrismClient(): PrismClient {
  const client = useContext(PrismContext);
  if (!client) {
    throw new Error('usePrismClient must be used within a PrismProvider');
  }
  return client;
}
