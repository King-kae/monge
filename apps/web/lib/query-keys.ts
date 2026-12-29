export const qk = {
  vendors: {
    list: (params?: object) => ['vendors', 'list', params] as const,
    bySlug: (slug: string) => ['vendors', 'slug', slug] as const,
    mine: ['vendors', 'mine'] as const,
  },
  categories: {
    mine: ['categories', 'mine'] as const,
  },
  menu: {
    all: ['menu'] as const,
    mine: ['menu', 'mine'] as const,
    public: (slug: string) => ['menu', 'public', slug] as const,
  },
  orders: {
    all: ['orders'] as const,
    mine: ['orders', 'mine'] as const,
    one: (id: string) => ['orders', 'one', id] as const,
    vendor: (status?: string) => ['orders', 'vendor', status ?? 'all'] as const,
  },
};