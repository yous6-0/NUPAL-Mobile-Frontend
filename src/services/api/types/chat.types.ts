// Chat API types matching backend DTOs
// These types are ready for future backend integration

export interface ChatSendRequestDto {
  conversation_id?: string; // Optional - if not provided, creates new conversation
  message: string; // Required - the user's message
  lang?: string; // Optional - language hint
}

export interface ChatReplyDto {
  kind: 'rag' | 'rl' | 'unknown' | 'mixed'; // Type of reply
  content: string; // The reply text
  metadata_json?: string; // Optional JSON metadata
}

export interface ChatSendResponseDto {
  conversation_id: string; // Conversation ID (use for subsequent messages)
  replies: ChatReplyDto[]; // Array of replies (usually 1, but can be multiple)
}

// Internal types for agent communication (not directly used by frontend)
export interface AgentHistoryMessageDto {
  role: 'user' | 'assistant';
  kind: 'rag' | 'rl' | 'unknown';
  content: string;
}

export interface AgentRouteRequestDto {
  student_id: string;
  message: string;
  history: AgentHistoryMessageDto[];
  rl_recommendation?: AgentRlRecommendationDto;
}

export interface AgentRlRecommendationDto {
  term_index?: number;
  courses: string[];
  slates_by_term?: any; // Complex type from backend
  metrics?: any; // Complex type from backend
  model_version?: string;
  policy_version?: string;
}

export interface AgentRouteResponseDto {
  intent: 'faq' | 'recommendation' | 'mixed';
  results: AgentResultDto[];
}

export interface AgentResultDto {
  kind: 'rag' | 'rl';
  answer: string;
  metadata?: any;
}


export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  is_pinned?: boolean;
}
