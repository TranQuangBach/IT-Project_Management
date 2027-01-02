// Trợ lý AI — API /api/ai (backend giữ API key Gemini, frontend không gọi Gemini trực tiếp)
import { USE_MOCK, get, post } from './http';
import { mockAi as mock } from './mock/store';
import type { ChatMessage } from '../types';

export const aiService = {
  messages: (id: number) => (USE_MOCK ? mock.getMessages(id) : get<ChatMessage[]>(`/ai/conversations/${id}/messages`)),
  send: (conversationId: number | null, message: string) =>
    USE_MOCK
      ? mock.sendMessage(conversationId, message)
      : post<{ conversationId: number; message: ChatMessage }>('/ai/chat', { conversationId, message }),
};
