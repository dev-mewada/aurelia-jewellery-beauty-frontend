import apiClient from './apiClient';
import { buildCacheKey, cachedRequest } from './apiCache';

export const aiApi = {
  async getStatus() {
    const key = buildCacheKey('ai-status', {});
    return cachedRequest(key, 300_000, async () => {
      const res = await apiClient.get('/ai/status');
      return res.data.data;
    });
  },
  async chat(payload) {
    const res = await apiClient.post('/ai/assistant/chat', payload);
    return res.data.data;
  },
  async getHistory() {
    const res = await apiClient.get('/ai/assistant/history');
    return res.data.data.messages;
  },
  async getRecommendations(params = {}) {
    const key = buildCacheKey('recommendations', params);
    return cachedRequest(key, 45_000, async () => {
      const res = await apiClient.get('/ai/recommendations', { params });
      return res.data.data;
    });
  },
  async beautyFinder(payload) {
    const res = await apiClient.post('/ai/beauty-finder', payload);
    return res.data.data;
  },
  async visualSearch(file) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post('/ai/visual-search', formData, {
      headers: { 'Content-Type': undefined },
    });
    return res.data.data;
  },
};
