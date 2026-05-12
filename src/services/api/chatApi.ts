// Chat API - Ready for backend integration
// Utilizing real API calls via baseClient

import { apiClient } from './baseClient';
import {
  ChatSendRequestDto,
  ChatSendResponseDto,
  ChatMessage,
  ChatConversation
} from './types/chat.types';

export const chatApi = {
  /**
   * Send a chat message
   * Requires authentication
   * 
   * @param conversationId - Optional. If provided, continues existing conversation.
   *                         If not provided, creates a new conversation.
   * @param message - The user's message text
   * @param lang - Optional language hint
   * 
   * @returns ChatSendResponseDto with conversation_id and replies array
   * 
   * Example:
   * ```typescript
   * const response = await chatApi.sendMessage('conversation-id', 'Hello!');
   * console.log(response.conversation_id); // Use this for next message
   * console.log(response.replies[0].content); // Bot's reply
   * ```
   */
  async sendMessage(
    message: string,
    conversationId?: string,
    lang?: string
  ): Promise<ChatSendResponseDto> {
    const request: ChatSendRequestDto = {
      message: message.trim(),
      conversation_id: conversationId,
      lang: lang,
    };

    return apiClient.post<ChatSendResponseDto>('/api/chat/send', request, true);
  },

  /**
   * Get all conversations for current user
   */
  async getConversations(): Promise<ChatConversation[]> {
    return apiClient.get<ChatConversation[]>('/api/chat/conversations', true);
  },

  /**
   * Get messages for a specific conversation
   */
  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    return apiClient.get<ChatMessage[]>(`/api/chat/conversations/${conversationId}/messages`, true);
  },

  /**
   * Delete a conversation
   */
  async deleteConversation(conversationId: string): Promise<void> {
    return apiClient.delete(`/api/chat/conversations/${conversationId}`, true);
  },

  /**
   * toggle pin status of a conversation
   */
  async togglePinConversation(conversationId: string, isPinned: boolean): Promise<void> {
    return apiClient.patch(`/api/chat/conversations/${conversationId}/pin`, isPinned, true);
  },

  /**
   * Rename a conversation
   */
  async renameConversation(conversationId: string, newTitle: string): Promise<void> {
    return apiClient.patch(`/api/chat/conversations/${conversationId}/title`, newTitle, true);
  },
};

