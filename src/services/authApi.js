import apiClient, { setCsrfToken } from './apiClient';

export const authApi = {
  async register(payload) {
    const res = await apiClient.post('/auth/register', payload);
    return res.data.data;
  },
  async verifyOtp(payload) {
    const res = await apiClient.post('/auth/verify-otp', payload);
    setCsrfToken(res.data?.data?.csrfToken);
    return res.data.data;
  },
  async resendOtp(payload) {
    const res = await apiClient.post('/auth/resend-otp', payload);
    return res.data.data;
  },
  async login(payload) {
    const res = await apiClient.post('/auth/login', payload);
    setCsrfToken(res.data?.data?.csrfToken);
    return res.data.data;
  },
  async logout() {
    const res = await apiClient.post('/auth/logout');
    setCsrfToken(null);
    return res.data;
  },
  async me() {
    const res = await apiClient.get('/auth/me');
    return res.data.data;
  },
  async updateProfile(payload) {
    const res = await apiClient.put('/auth/profile', payload);
    return res.data.data;
  },
  async forgotPassword(payload) {
    const res = await apiClient.post('/auth/forgot-password', payload);
    return res.data;
  },
  async resetPassword(payload) {
    const res = await apiClient.post('/auth/reset-password', payload);
    return res.data;
  },
};
