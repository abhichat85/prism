import type { CollectionBeforeChangeHook } from 'payload';

/**
 * Sends email notifications to editors when content enters review.
 * Detects reviewStatus transition from 'draft' to 'in_review'.
 * Non-blocking: errors are logged but never thrown.
 */
export function createReviewNotifier(): CollectionBeforeChangeHook {
  return async ({ data, originalDoc, req }) => {
    // Only fire on transition TO in_review
    if (data.reviewStatus !== 'in_review' || originalDoc?.reviewStatus === 'in_review') {
      return data;
    }

    const tenantId =
      typeof data.tenant === 'object' && data.tenant !== null
        ? (data.tenant as { id: string }).id
        : data.tenant;

    if (!tenantId) return data;

    try {
      // Get tenant for Resend config
      const tenant = await req.payload.findByID({
        collection: 'tenants',
        id: String(tenantId),
        depth: 0,
      });

      if (!tenant?.resendApiKey) return data;

      // Find editors/admins for this tenant
      const editors = await req.payload.find({
        collection: 'authors',
        where: {
          role: { in: ['editor', 'admin'] },
          tenants: { contains: tenantId },
          notifyOnReviewReady: { equals: true },
        },
        limit: 50,
        depth: 0,
      });

      if (editors.docs.length === 0) return data;

      const recipients = editors.docs
        .map((e) => e.email as string)
        .filter(Boolean);

      if (recipients.length === 0) return data;

      const title = data.title ?? data.subject ?? data.name ?? 'Untitled';
      const submitter = req.user
        ? (req.user as { name?: string; email?: string }).name ?? (req.user as { email?: string }).email
        : 'Unknown';

      // Dynamic import to avoid coupling collections → agents at module level
      const { ResendService } = await import('@prism/agents/email/resend-service');
      const service = new ResendService({
        apiKey: tenant.resendApiKey as string,
        fromEmail: (tenant.fromEmail as string) ?? `noreply@${tenant.domain}`,
        fromName: (tenant.fromName as string) ?? tenant.name,
      });

      await service.send({
        from: service.from,
        to: recipients,
        subject: `[Review Ready] ${title}`,
        html: `
          <h2>Content ready for review</h2>
          <p><strong>${title}</strong> was submitted for review by ${submitter}.</p>
          <p>Log in to the admin panel to review and approve.</p>
        `,
      });
    } catch {
      // Never block content creation/update for notification failures
    }

    return data;
  };
}
