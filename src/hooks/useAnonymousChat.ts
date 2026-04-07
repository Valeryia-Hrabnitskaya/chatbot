import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import {getOrCreateSessionId} from '@/lib/sessionStorage';
import {useCreateChat} from './useCreateChat';
import {getCurrentUser} from "@/lib/authorization";
import {getAnonymousChatRequest} from "@/lib/api/chatApi";

export function useAnonymousChat() {
  const [chatId, setChatId] = useState<string | null>(null);
  const [remainingQueries, setRemainingQueries] = useState<number | null>(null);
  const [isLimitExceeded, setIsLimitExceeded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();
  const createChat = useCreateChat();

  useEffect(() => {
    const initializeAnonymousChat = async () => {
      const user = await getCurrentUser();

      if (user) {
        router.push('/chats');
        return;
      }

      try {
        const sessionId = getOrCreateSessionId();
        const data = await getAnonymousChatRequest(sessionId);

        setChatId(data.chatId || null);
        setRemainingQueries(data.remaining);

        if (data.remaining <= 0 || !data.allowed) {
          setIsLimitExceeded(true);
        }
      } catch (error) {
        console.error('Failed to load anonymous chat:', error);
        setChatId(null);
        setRemainingQueries(3);
      }

      setIsLoading(false);
    };

    initializeAnonymousChat();
  }, [router]);

  const createChatIfNeeded = async (): Promise<string | null> => {
    try {
      const sessionId = getOrCreateSessionId();
      const newChat = await createChat.mutateAsync({sessionId});

      setChatId(newChat.id);

      return newChat.id
    } catch (error) {
      console.error('Failed to create chat:', error)
      return null;
    }
  };

  return {
    chatId,
    remainingQueries,
    setRemainingQueries,
    isLimitExceeded,
    setIsLimitExceeded,
    isLoading,
    createChatIfNeeded,
  };
}

