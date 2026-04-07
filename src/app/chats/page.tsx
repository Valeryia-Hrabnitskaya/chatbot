'use client';

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import {useQueryClient} from '@tanstack/react-query';
import {Sidebar} from '@/components/chat/Sidebar';
import {MessageInput} from '@/components/chat/MessageInput';
import {useCreateChat} from '@/hooks/useCreateChat';
import {getCurrentUser} from "@/lib/authorization";

import type {User} from '@supabase/supabase-js';

export default function ChatsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const createChat = useCreateChat();

  useEffect(() => {
    const checkAuthorization = async () => {
      const user = await getCurrentUser();

      if (!user) {
        router.push('/');
      } else {
        setUser(user);
        setIsLoading(false);
      }
    }

    checkAuthorization()
  }, [router]);

  const handleSendMessage = async (content: string) => {
    try {
      const newChat = await createChat.mutateAsync({content});

      queryClient.setQueryData(['messages', newChat.id], []);
      localStorage.setItem('firstMessage', content);
      router.push(`/chat/${newChat.id}`);
    } catch (error) {
      console.error('Failed to create chat:', error);
    }
  };

  if (isLoading) {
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
        <div className="flex items-center justify-center h-full text-gray-500">
          Начните диалог с AI ассистентом
        </div>
        <MessageInput
          onSend={handleSendMessage}
          isLoading={createChat.isPending}
          disabled={false}
        />
      </main>
    </div>
  );
}


