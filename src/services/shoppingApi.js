import apiClient from './apiClient';
import { catalogApi } from './catalogApi';

export const shoppingApi = {
  async getCart() {
    const res = await apiClient.get('/cart');
    return res.data.data;
  },
  async addToCart(payload) {
    const res = await apiClient.post('/cart/items', payload);
    return res.data.data;
  },
  async updateCartItem(itemId, quantity) {
    const res = await apiClient.patch(`/cart/items/${itemId}`, { quantity });
    return res.data.data;
  },
  async removeCartItem(itemId) {
    const res = await apiClient.delete(`/cart/items/${itemId}`);
    return res.data.data;
  },
  async getWishlist() {
    const res = await apiClient.get('/wishlist');
    return res.data.data;
  },
  async addWishlist(productId) {
    const res = await apiClient.post(`/wishlist/${productId}`);
    return res.data.data;
  },
  async removeWishlist(productId) {
    const res = await apiClient.delete(`/wishlist/${productId}`);
    return res.data.data;
  },
  async getAddresses() {
    const res = await apiClient.get('/addresses');
    return res.data.data.addresses;
  },
  async createAddress(payload) {
    const res = await apiClient.post('/addresses', payload);
    return res.data.data.address;
  },
  async updateAddress(id, payload) {
    const res = await apiClient.put(`/addresses/${id}`, payload);
    return res.data.data.address;
  },
  async deleteAddress(id) {
    const res = await apiClient.delete(`/addresses/${id}`);
    return res.data;
  },
  async validateCoupon(code) {
    const res = await apiClient.post('/coupons/validate', { code });
    return res.data.data;
  },
  async getPaymentMethods() {
    const res = await apiClient.get('/payments/methods');
    return res.data.data.methods;
  },
  async checkout(payload) {
    const res = await apiClient.post('/orders/checkout', payload);
    catalogApi.invalidateCache();
    return res.data.data.order;
  },
  async getMyOrders() {
    const res = await apiClient.get('/orders');
    return res.data.data.orders;
  },
  async getOrderById(id) {
    const res = await apiClient.get(`/orders/${id}`);
    return res.data.data.order;
  },
  async cancelOrder(id, reason) {
    const res = await apiClient.post(`/orders/${id}/cancel`, { reason });
    catalogApi.invalidateCache();
    return res.data.data.order;
  },
};
