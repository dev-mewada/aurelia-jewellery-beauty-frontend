import apiClient from './apiClient';

export const catalogApi = {
  async getCategories(params = {}) {
    const res = await apiClient.get('/categories', { params });
    return res.data.data.categories;
  },
  async getProducts(params = {}) {
    const res = await apiClient.get('/products', { params });
    return {
      products: res.data.data.products,
      pagination: res.data.meta.pagination,
    };
  },
  async getSuggestions(q) {
    const res = await apiClient.get('/products/suggestions', { params: { q } });
    return res.data.data.suggestions;
  },
  async getProductBySlug(slug) {
    const res = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
    return res.data.data;
  },
  async createReview(productId, payload) {
    const res = await apiClient.post(`/products/${productId}/reviews`, payload);
    return res.data.data.reviews;
  },
  async getBanners(placement = null) {
    const res = await apiClient.get('/banners', { params: placement ? { placement } : {} });
    return res.data.data.banners;
  },
  async subscribeNewsletter(email) {
    const res = await apiClient.post('/newsletter', { email });
    return res.data;
  },
};
