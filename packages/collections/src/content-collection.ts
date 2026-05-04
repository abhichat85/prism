import type { CollectionConfig, Field } from 'payload';
import {
  tenantScopedRead,
  tenantScopedWrite,
} from './access/tenant-scoped';
import { publishingFields } from './fields/publishing';
import { seoFields } from './fields/seo';
import { createAutoFields } from './hooks/auto-fields';
import { createPublishGate } from './hooks/publish-gate';
import { createWebhookDispatcher } from './hooks/webhook-dispatcher';

export interface ContentCollectionConfig {
  slug: string;
  fields: Field[];
  admin?: Partial<CollectionConfig['admin']>;
  versions?: CollectionConfig['versions'];
  includeReviewStatus?: boolean;
  includeSeoFields?: boolean;
}

/**
 * Factory for content collections with standard config:
 * - Versioning with drafts enabled
 * - Tenant-scoped access control
 * - Publishing pipeline hooks (gate + auto-fields + webhook)
 * - Optional SEO fields group
 */
export function defineContentCollection(
  config: ContentCollectionConfig,
): CollectionConfig {
  const {
    slug,
    fields: userFields,
    admin: userAdmin,
    versions,
    includeReviewStatus = true,
    includeSeoFields = false,
  } = config;

  const allFields: Field[] = [
    ...userFields,
    ...publishingFields({ includeReviewStatus }),
    ...(includeSeoFields ? seoFields() : []),
  ];

  return {
    slug,
    admin: {
      useAsTitle: 'title',
      ...userAdmin,
    },
    versions: versions ?? {
      drafts: true,
      maxPerDoc: 25,
    },
    access: {
      read: tenantScopedRead,
      create: tenantScopedWrite,
      update: tenantScopedWrite,
      delete: tenantScopedWrite,
    },
    hooks: {
      beforeChange: [createPublishGate(), createAutoFields()],
      afterChange: [createWebhookDispatcher(slug)],
    },
    fields: allFields,
  };
}
