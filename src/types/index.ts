export interface Chat {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  chat_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
}

export type ChatMessage = {
  role: MessageRole;
  content: string;
};

export type AnonymousQuery = {
  session_id: string;
  chat_id: string;
  count: number;
  expires_at: string;
}

export type AnonymousQueryLimitCheckResult = {
  allowed: boolean;
  remaining: number;
  expiresAt: string | null;
};

export type AnonymousSessionData = {
  chatId: string;
  remaining: number;
  allowed: boolean;
};

export type { User } from '@supabase/supabase-js';
