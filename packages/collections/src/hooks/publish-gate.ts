import type { CollectionBeforeChangeHook } from 'payload';

/**
 * Gates `_status` transitions to `published`.
 *
 * Rules:
 * - If tenant has `autoPublishPolicy: 'auto_publish'`, allow and set reviewStatus to 'approved'
 * - Otherwise, `_status: 'published'` requires `reviewStatus: 'approved'`
 * - If blocked, revert `_status` to `'draft'`
 */
export function createPublishGate(): CollectionBeforeChangeHook {
  return async ({ data, req }) => {
    // Only gate when attempting to publish
    if (data._status !== 'published') return data;

    // Look up tenant for autoPublishPolicy
    const tenantId =
      typeof data.tenant === 'object' && data.tenant !== null
        ? (data.tenant as { id: string }).id
        : data.tenant;

    let autoPublish = false;

    if (tenantId) {
      try {
        const tenant = await req.payload.findByID({
          collection: 'tenants',
          id: tenantId,
          depth: 0,
        });
        autoPublish = tenant?.autoPublishPolicy === 'auto_publish';
      } catch {
        // Tenant lookup failed — fall through to normal gate
      }
    }

    if (autoPublish) {
      data.reviewStatus = 'approved';
      if (!data.publishedAt) {
        data.publishedAt = new Date().toISOString();
      }
      return data;
    }

    // Normal gate: must be approved to publish
    if (data.reviewStatus !== 'approved') {
      data._status = 'draft';
      return data;
    }

    return data;
  };
}
