// Trợ lý AI — API /api/ai (backend giữ API key Gemini, frontend không gọi Gemini trực tiếp)
import { USE_MOCK, del, get, post } from './http';
import { mockAi as mock } from './mock/store';
import type { ChatMessage, Conversation } from '../types';

export const aiService = {
  conversations: () => (USE_MOCK ? mock.listConversations() : get<Conversation[]>('/ai/conversations')),
  removeConversation: (id: number) => (USE_MOCK ? mock.deleteConversation(id) : del<void>(`/ai/conversations/${id}`)),
  messages: (id: number) => (USE_MOCK ? mock.getMessages(id) : get<ChatMessage[]>(`/ai/conversations/${id}/messages`)),
  send: (conversationId: number | null, message: string) =>
    USE_MOCK
      ? mock.sendMessage(conversationId, message)
      : post<{ conversationId: number; message: ChatMessage }>('/ai/chat', { conversationId, message }),
  /** Hạn mức token AI trong ngày của tài khoản */
  quota: () =>
    USE_MOCK ? Promise.resolve({ used: 0, limit: 0, remaining: 1 }) : get<{ used: number; limit: number; remaining: number }>('/ai/quota'),
};
