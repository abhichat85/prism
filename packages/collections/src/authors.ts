import type { Access, CollectionConfig } from 'payload';

type UserRole = 'admin' | 'editor' | 'author' | 'viewer';

interface PrismUser {
  id: string;
  email: string;
  role: UserRole;
  tenants?: Array<string | { id: string }>;
  isAiAgent?: boolean;
}

const isAdmin: Access = ({ req: { user } }) => {
  return (user as unknown as PrismUser | undefined)?.role === 'admin';
};

const isAdminOrSelf: Access = ({ req: { user }, id }) => {
  if (!user) return false;
  const u = user as unknown as PrismUser;
  if (u.role === 'admin') return true;
  // Payload's id can be string or number depending on DB; coerce both sides.
  return String(u.id) === String(id);
};

export const Authors: CollectionConfig = {
  slug: 'authors',
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 days
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
    maxLoginAttempts: 5,
    lockTime: 60 * 1000 * 10, // 10 minutes
    verify: false, // Set true once email is wired in Phase 2
    useAPIKey: false,
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'isAiAgent'],
    description: 'Human authors and AI agent identities.',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'textarea' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'author',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Author', value: 'author' },
        { label: 'Viewer', value: 'viewer' },
      ],
      access: {
        update: ({ req }) =>
          (req.user as unknown as PrismUser | undefined)?.role === 'admin',
      },
    },
    {
      name: 'tenants',
      type: 'relationship',
      relationTo: 'tenants',
      hasMany: true,
      admin: {
        description:
          'Tenants this user has scoped access to. Admins ignore this list.',
      },
    },
    {
      name: 'isAiAgent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Marks AI agent identities. Used in audit logs to distinguish from humans.',
      },
    },
    {
      name: 'socialLinks',
      type: 'group',
      fields: [
        { name: 'twitter', type: 'text' },
        { name: 'linkedin', type: 'text' },
        { name: 'github', type: 'text' },
        { name: 'website', type: 'text' },
      ],
    },
    // --- Phase 4: TOTP 2FA ---
    {
      name: 'totpSecret',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'totpEnabled',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Whether 2FA is enabled for this account.',
        position: 'sidebar',
      },
    },
    {
      name: 'totpRecoveryCodes',
      type: 'json',
      admin: { hidden: true },
    },
    // --- Phase 4: Notifications ---
    {
      name: 'notifyOnReviewReady',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Email me when content enters review.',
        position: 'sidebar',
      },
    },
    {
      name: 'notifyOnPublished',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Email me when content is published.',
        position: 'sidebar',
      },
    },
  ],
};
