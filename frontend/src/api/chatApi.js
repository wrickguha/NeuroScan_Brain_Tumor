/**
 * chatApi.js — Real Flask backend chat calls.
 *
 * POST /api/chat  →  { success, data: { response, provider, chat_id } }
 * GET  /api/chat/history → { success, data: { history: [...] } }
 *   history items: { id, message, response, created_at }
 *   (each item = one exchange: user message + bot response)
 * DELETE /api/chat/history → { success, data: { deleted_count } }
 */
import axiosInstance from './axiosInstance';

const WELCOME_MESSAGE = {
  id: 'msg-welcome',
  sender: 'bot',
  text: 'Hello! I am your AI Brain Tumor Assistant. I can help you understand brain tumor types, interpret scan results, and answer neuro-radiology questions. How can I assist you today?',
  timestamp: new Date().toISOString(),
};

export const chatApi = {
  /**
   * GET /api/chat/history
   * Fetch the user's chat history.
   * Backend stores pairs: { message (user), response (bot) }
   */
  getHistory: async () => {
    try {
      const response = await axiosInstance.get('/chat/history');
      const history = response.data.data?.history || [];

      // Each history row contains both the user message and bot response
      // Expand them into alternating user/bot message objects
      const messages = [];
      history.forEach((item) => {
        if (item.message) {
          messages.push({
            id: `u-${item.id}`,
            sender: 'user',
            text: item.message,
            timestamp: item.created_at || new Date().toISOString(),
          });
        }
        if (item.response) {
          messages.push({
            id: `b-${item.id}`,
            sender: 'bot',
            text: item.response,
            timestamp: item.created_at || new Date().toISOString(),
          });
        }
      });

      return messages.length > 0 ? [WELCOME_MESSAGE, ...messages] : [WELCOME_MESSAGE];
    } catch (err) {
      console.warn('Chat history unavailable:', err.message);
      return [WELCOME_MESSAGE];
    }
  },

  /**
   * POST /api/chat
   * Send a user message and receive the AI reply.
   * Backend returns: { response, provider, chat_id }
   */
  sendMessage: async (text) => {
    const response = await axiosInstance.post('/chat', { message: text });
    const { response: reply, chat_id } = response.data.data;
    return {
      id: chat_id ? `b-${chat_id}` : `bot-${Date.now()}`,
      sender: 'bot',
      text: reply,
      timestamp: new Date().toISOString(),
    };
  },

  /**
   * DELETE /api/chat/history
   * Clear the user's chat history.
   */
  clearHistory: async () => {
    try {
      await axiosInstance.delete('/chat/history');
    } catch {
      // Soft fail — clear locally regardless
    }
    return [WELCOME_MESSAGE];
  },
};
