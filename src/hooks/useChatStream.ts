import {useRef, useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import type {Message} from '@/types';
import {addMessageToCache, createAIMessage, createUserMessage, processAIStream} from '@/lib/streamUtils';
import {addMessageRequest} from "@/lib/api/messageApi";

interface UseChatStreamOptions {
  chatId: string;
}

export function useChatStream({chatId}: UseChatStreamOptions) {
  const queryClient = useQueryClient();
  const [streamingMessage, setStreamingMessage] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = async (content: string) => {
    const userMessage = createUserMessage(chatId, content);

    addMessageToCache(queryClient, chatId, userMessage);
    setStreamingMessage('');
    abortControllerRef.current = new AbortController();

    try {
      const currentMessages = queryClient.getQueryData<Message[]>(['messages', chatId]) || [];
      const response = await addMessageRequest({
        messages: currentMessages,
        chatId,
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const fullResponse = await processAIStream(response.body.getReader(), setStreamingMessage);
      const aiMessage = createAIMessage(chatId, fullResponse);

      addMessageToCache(queryClient, chatId, aiMessage);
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
