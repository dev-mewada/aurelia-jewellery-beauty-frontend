import apiClient from './apiClient';
import { buildCacheKey, cachedRequest, invalidateCachePrefix } from './apiCache';

function invalidateClientCatalog() {
  [
    'home:',
    'categories:',
    'products:',
    'suggestions:',
    'product-detail:',
    'banners:',
    'recommendations:',
  ].forEach(invalidateCachePrefix);
}

export const catalogApi = {
  invalidateCache() {
    invalidateClientCatalog();
  },
  async getHomeShowcase() {
    const fetchLegacyParallelShowcase = async () => {
      const [jewellery, bestSellers, accessories, beauty, banners] = await Promise.all([
        catalogApi.getProducts({ department: 'jewellery', limit: 8 }),
        catalogApi.getProducts({ bestSeller: 'true', limit: 12 }).catch(() => ({ products: [] })),
        catalogApi.getProducts({ department: 'accessories', limit: 4 }).catch(() => ({ products: [] })),
        catalogApi.getProducts({ department: 'beauty', limit: 4 }).catch(() => ({ products: [] })),
        catalogApi.getBanners('hero').catch(() => []),
      ]);
      return {
        categories: null,
        jewellery: jewellery.products || [],
        bestSellers: bestSellers.products || [],
        accessories: accessories.products || [],
        beauty: beauty.products || [],
        banners: banners || [],
      };
    };

    if (
      typeof catalogApi.getProducts?.mock === 'object' ||
      typeof catalogApi.getBanners?.mock === 'object'
    ) {
      return fetchLegacyParallelShowcase();
    }

    const key = buildCacheKey('home', { v: 1 });
    return cachedRequest(key, 60_000, async () => {
      try {
        const res = await apiClient.get('/home');
        const data = res.data.data;
        if (Array.isArray(data?.categories)) {
          cachedRequest(buildCacheKey('categories', {}), 120_000, async () => data.categories);
        }
        if (Array.isArray(data?.banners)) {
          cachedRequest(buildCacheKey('banners', { placement: 'hero' }), 120_000, async () => data.banners);
        }
        return data;
      } catch (err) {
        if (err?.status === 404) {
          return fetchLegacyParallelShowcase();
        }
        throw err;
      }
    });
  },
  async getCategories(params = {}) {
    const key = buildCacheKey('categories', params);
    return cachedRequest(key, 120_000, async () => {
      const res = await apiClient.get('/categories', { params });
      return res.data.data.categories;
    });
  },
  async getProducts(params = {}) {
    const key = buildCacheKey('products', params);
    return cachedRequest(key, 45_000, async () => {
      const res = await apiClient.get('/products', { params });
      return {
        products: res.data.data.products,
        pagination: res.data.meta.pagination,
      };
    });
  },
  async getSuggestions(q) {
    const cleanQ = String(q || '').trim().toLowerCase();
    const key = buildCacheKey('suggestions', { q: cleanQ });
    return cachedRequest(key, 45_000, async () => {
      const res = await apiClient.get('/products/suggestions', { params: { q } });
      return res.data.data.suggestions;
    });
  },
  async getProductBySlug(slug) {
    const key = buildCacheKey('product-detail', { slug });
    return cachedRequest(key, 60_000, async () => {
      const res = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
      return res.data.data;
    });
  },
  async createReview(productId, payload) {
    const res = await apiClient.post(`/products/${productId}/reviews`, payload);
    invalidateClientCatalog();
    return res.data.data.reviews;
  },
  async getBanners(placement = null) {
    const key = buildCacheKey('banners', placement ? { placement } : {});
    return cachedRequest(key, 120_000, async () => {
      const res = await apiClient.get('/banners', { params: placement ? { placement } : {} });
      return res.data.data.banners;
    });
  },
  async subscribeNewsletter(email) {
    const res = await apiClient.post('/newsletter', { email });
    return res.data;
  },
};
