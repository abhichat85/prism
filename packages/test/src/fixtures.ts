export const mockTenant = {
  id: 'tenant-1',
  slug: 'einstein-labs',
  name: 'Einstein Labs',
  domain: 'einsteinlabs.ai',
  brandColor: '#a78bfa',
  apiKey: 'prk_mock_einstein',
  agentApiKey: 'prag_mock_einstein',
  autoPublishPolicy: 'review_required' as const,
};

export const mockAuthor = {
  id: 'author-1',
  email: 'admin@example.com',
  name: 'Test Admin',
  role: 'admin' as const,
  isAiAgent: false,
};

export const mockPost = {
  id: 'post-1',
  title: 'Hello PRISM',
  slug: 'hello-prism',
  tenant: 'tenant-1',
};

export const mockTag = {
  id: 'tag-1',
  label: 'AI',
  slug: 'ai',
  color: '#a78bfa',
};

export const mockMedia = {
  id: 'media-1',
  filename: 'cover.webp',
  mimeType: 'image/webp',
  altText: 'Test cover',
  url: 'https://media.example.com/cover.webp',
};
