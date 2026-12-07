import apiClient from './apiClient';

export const voiceAssistantService = {
  async getStatus() {
    const res = await apiClient.get('/voice-assistant/status');
    return res.data.data;
  },

  async sendMessage({ message, language = 'en', sessionKey, currentProductSlug, history = [] }) {
    const res = await apiClient.post('/voice-assistant/message', {
      message,
      language,
      sessionKey,
      ...(currentProductSlug ? { currentProductSlug } : {}),
      history,
    });
    return res.data.data;
  },

  async executeAction({
    action,
    language = 'en',
    productId,
    variantId = null,
    itemId,
    quantity = 1,
    confirmed = true,
    requestId,
  }) {
    const res = await apiClient.post('/voice-assistant/action', {
      action,
      language,
      productId,
      variantId,
      itemId,
      quantity,
      confirmed,
      requestId,
    });
    return res.data.data;
  },
};
