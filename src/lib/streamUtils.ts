import {Message, MessageRole} from '@/types';
import {QueryClient} from '@tanstack/react-query';

export interface StreamData {
  chunk?: string;
  done?: boolean;
  remainingQueries?: number;
  error?: string;
}

export function handleStreamChunk(
  data: StreamData,
  accumulatedResponse: string,
  onChunk: (response: string) => void,
  onRemainingQueriesUpdate?: (remaining: number) => void
): string {
  if (data.remainingQueries !== undefined) {
    onRemainingQueriesUpdate?.(data.remainingQueries);
  }

  if (data.chunk) {
    accumulatedResponse += data.chunk;
    onChunk(accumulatedResponse);
  }

  return accumulatedResponse;
}

export async function processAIStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onChunk: (response: string) => void,
  onRemainingQueriesUpdate?: (remaining: number) => void
): Promise<string> {
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulatedResponse = '';

  while (true) {
    const {done, value} = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, {stream: true});
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6)) as StreamData;

          accumulatedResponse = handleStreamChunk(
            data,
            accumulatedResponse,
            onChunk,
            onRemainingQueriesUpdate
          );
        } catch (e) {
          console.error('Failed to parse stream data:', e);
        }
      }
    }
  }

  return accumulatedResponse;
}

export function addMessageToCache(
  queryClient: QueryClient,
  chatId: string,
  message: Message
) {
  queryClient.setQueryData<Message[]>(['messages', chatId], (currentMessages) => [...(currentMessages || []), message])
}

function createMessage(chatId: string, content: string, role: MessageRole): Message {
  return {
    id: crypto.randomUUID(),
    chat_id: chatId,
    role,
    content,
    created_at: new Date().toISOString()
  };
}

export function createUserMessage(chatId: string, content: string): Message {
  return createMessage(chatId, content, 'user');
}

export function createAIMessage(chatId: string, content: string): Message {
  return createMessage(chatId, content, 'assistant');
}

