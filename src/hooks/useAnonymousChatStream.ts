import {useRef, useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {getOrCreateSessionId} from '@/lib/sessionStorage';
import type {Message} from '@/types';
import {addMessageToCache, createAIMessage, createUserMessage, processAIStream} from '@/lib/streamUtils';
import {addMessageRequest} from "@/lib/api/messageApi";

interface UseAnonymousChatStreamOptions {
  chatId: string | null;
  onLimitExceeded: () => void;
  onRemainingQueriesUpdate: (remaining: number) => void;
  createChatIfNeeded: () => Promise<string | null>;
}
export function useAnonymousChatStream({
                                         chatId,
                                         onLimitExceeded,
                                         onRemainingQueriesUpdate,
                                         createChatIfNeeded
                                       }: UseAnonymousChatStreamOptions) {
  const queryClient = useQueryClient();
  const [streamingMessage, setStreamingMessage] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = async (content: string) => {
    let currentChatId = chatId;

    if (!currentChatId) {
      currentChatId = await createChatIfNeeded();

      if (!currentChatId) {
        console.error('Failed to create anonymous chat');
        return;
      }
    }

    const userMessage = createUserMessage(currentChatId, content);

    addMessageToCache(queryClient, currentChatId, userMessage);
    setStreamingMessage('');
    abortControllerRef.current = new AbortController();

    try {
      const sessionId = getOrCreateSessionId();
      const currentMessages = queryClient.getQueryData<Message[]>(['messages', currentChatId]) || [];
      const response = await addMessageRequest({
        messages: currentMessages,
        chatId: currentChatId,
        signal: abortControllerRef.current.signal,
        sessionId
      });

      if (response.status === 429) {
        queryClient.setQueryData<Message[]>(['messages', currentChatId], (currentMessages) => (currentMessages || []).slice(0, -1));

        onLimitExceeded();
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const fullResponse = await processAIStream(
        response.body.getReader(),
        setStreamingMessage,
        onRemainingQueriesUpdate
      );

      const aiMessage = createAIMessage(currentChatId, fullResponse);

      addMessageToCache(queryClient, currentChatId, aiMessage);
      setStreamingMessage('');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Request cancelled');
      } else {
        console.error('Send message error:', error);
      }
      setStreamingMessage('');
    }
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setStreamingMessage('');
    }
  };

  return {
    streamingMessage,
    sendMessage,
    stopGeneration,
    isStreaming: !!streamingMessage
  };
}

