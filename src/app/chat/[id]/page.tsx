'use client';
import {useParams, useRouter} from 'next/navigation';
import {Sidebar} from '@/components/chat/Sidebar';
import {MessageList} from '@/components/chat/MessageList';
import {MessageInput} from '@/components/chat/MessageInput';
import {useChatStream} from '@/hooks/useChatStream';
import {useEffect, useState} from 'react';
import {useGetChatMessages} from "@/hooks/useGetChatMessages";
import {getCurrentUser} from "@/lib/authorization";
import type {User} from "@supabase/supabase-js";

export default function ChatPage() {
  const {id} = useParams<{ id: string | undefined }>();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const {data: messages = [], isLoading} = useGetChatMessages(id)
  const {streamingMessage, sendMessage, stopGeneration} = useChatStream({
    chatId: id as string
  });

  useEffect(() => {
    const initializeUser = async () => {
      const user = await getCurrentUser();

      if (!user) {
        router.replace('/');
        return;
      }

      setUser(user);
      setIsAuthLoading(false);
    }

    initializeUser()
  }, [router]);

  useEffect(() => {
    const firstMessage = localStorage.getItem('firstMessage');

    if (firstMessage) {
      localStorage.removeItem('firstMessage');
      setTimeout(() => {
        sendMessage(firstMessage);
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (isAuthLoading || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-white text-lg">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar user={user}/>
      <main className="flex-1 flex flex-col">
        <header className="border-b p-4 bg-white flex justify-between items-center h-[64px]">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold">Чат</h1>
          </div>
          <button
            onClick={stopGeneration}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
            style={{ display: streamingMessage ? 'block' : 'none' }}
          >
            Остановить
          </button>
        </header>
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center h-full">
            <div className="text-gray-500">Загрузка сообщений...</div>
          </div>
        ) : (
          <MessageList messages={messages} streamingMessage={streamingMessage} />
        )}
        <MessageInput onSend={sendMessage} isLoading={!!streamingMessage}/>
      </main>
    </div>
  );
}
