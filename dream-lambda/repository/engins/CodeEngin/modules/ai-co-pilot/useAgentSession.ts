'use client';

export { useAgentSession } from '@/engins/useAgentSession';

export interface AgentMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface UseAgentSessionReturn {
  sessionId: string | null;
  messages: AgentMessage[];
  isLoading: boolean;
  isActive: boolean;
  startSession: () => Promise<void>;
  sendPrompt: (prompt: string) => Promise<void>;
  closeSession: () => Promise<void>;
}

