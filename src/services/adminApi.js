import apiClient from './apiClient';
import { catalogApi } from './catalogApi';

export const adminApi = {
  async getDashboard(params = {}) {
    const res = await apiClient.get('/admin/dashboard', { params });
    return res.data.data;
  },
  async getSettings() {
    const res = await apiClient.get('/admin/settings');
    return res.data.data;
  },
  async getAiInsights() {
    const res = await apiClient.get('/admin/ai/insights');
    return res.data.data;
  },
  async getProducts(params = {}) {
    const res = await apiClient.get('/admin/products', { params });
    return {
      products: res.data.data.products,
      pagination: res.data.meta.pagination,
    };
  },
  async getProductById(id) {
    const res = await apiClient.get(`/admin/products/${id}`);
    return res.data.data.product;
  },
  async createProduct(payload) {
    const res = await apiClient.post('/admin/products', payload);
    catalogApi.invalidateCache();
    return res.data.data.product;
  },
  async updateProduct(id, payload) {
    const res = await apiClient.put(`/admin/products/${id}`, payload);
    catalogApi.invalidateCache();
    return res.data.data.product;
  },
  async deleteProduct(id) {
    const res = await apiClient.delete(`/admin/products/${id}`);
    catalogApi.invalidateCache();
    return res.data;
  },
  async adjustInventory(payload) {
    const res = await apiClient.post('/admin/inventory/adjust', payload);
    catalogApi.invalidateCache();
    return res.data;
  },
  async getCategories() {
    const res = await apiClient.get('/admin/categories');
    return res.data.data.categories;
  },
  async createCategory(payload) {
    const res = await apiClient.post('/admin/categories', payload);
    catalogApi.invalidateCache();
    return res.data.data.category;
  },
  async updateCategory(id, payload) {
    const res = await apiClient.put(`/admin/categories/${id}`, payload);
    catalogApi.invalidateCache();
    return res.data.data.category;
  },
  async deleteCategory(id) {
    const res = await apiClient.delete(`/admin/categories/${id}`);
    catalogApi.invalidateCache();
    return res.data;
  },
  async getOrders(params = {}) {
    const res = await apiClient.get('/admin/orders', { params });
    return {
      orders: res.data.data.orders,
      pagination: res.data.meta.pagination,
    };
  },
  async updateOrderStatus(id, status, reason = '') {
    const res = await apiClient.patch(`/admin/orders/${id}/status`, { status, reason });
    return res.data.data.order;
  },
  async getCustomers(params = {}) {
    const res = await apiClient.get('/admin/customers', { params });
    return {
      customers: res.data.data.customers,
      pagination: res.data.meta.pagination,
    };
  },
  async getCoupons() {
    const res = await apiClient.get('/admin/coupons');
    return res.data.data.coupons;
  },
  async createCoupon(payload) {
    const res = await apiClient.post('/admin/coupons', payload);
    return res.data.data.coupon;
  },
  async toggleCoupon(id, isActive) {
    const res = await apiClient.patch(`/admin/coupons/${id}`, { isActive });
    return res.data;
  },
  async deleteCoupon(id) {
    const res = await apiClient.delete(`/admin/coupons/${id}`);
    return res.data;
  },
  async getBanners() {
    const res = await apiClient.get('/admin/banners');
    return res.data.data.banners;
  },
  async createBanner(payload) {
    const res = await apiClient.post('/admin/banners', payload);
    catalogApi.invalidateCache();
    return res.data.data.banner;
  },
  async deleteBanner(id) {
    const res = await apiClient.delete(`/admin/banners/${id}`);
    catalogApi.invalidateCache();
    return res.data;
  },
  async getReviews() {
    const res = await apiClient.get('/admin/reviews');
    return res.data.data.reviews;
  },
  async moderateReview(id, status) {
    const res = await apiClient.patch(`/admin/reviews/${id}`, { status });
    catalogApi.invalidateCache();
    return res.data;
  },
};
