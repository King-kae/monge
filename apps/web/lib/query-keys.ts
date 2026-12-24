export const qk = {
  vendors: {
    list: (params?: object) => ['vendors', 'list', params] as const,
    bySlug: (slug: string) => ['vendors', 'slug', slug] as const,
    mine: ['vendors', 'mine'] as const,
  },
};