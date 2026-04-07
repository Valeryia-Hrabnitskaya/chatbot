'use client';

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import {LogInIcon, MessageCircleIcon} from 'lucide-react';
import {getCurrentUser, signInWithGoogle} from "@/lib/authorization";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthorization = async () => {
      const user = await getCurrentUser();

      setIsLoading(false);

      if (user) {
        router.push('/chats');
      }
    };

    checkAuthorization();
  }, [router]);

  const handleAnonymousChat = () => {
    router.push('/chat/anonymous');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-lg">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="w-full max-w-md p-8 bg-gray-800 rounded-lg shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">ChatBot</h1>
          <p className="text-gray-400">Выберите способ начать общение</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleAnonymousChat}
            className="w-full p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-3"
          >
            <MessageCircleIcon size={20}/>
            Чат без входа (3 вопроса)
          </button>

          <button
            onClick={signInWithGoogle}
            className="w-full p-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-3"
          >
            <LogInIcon size={20}/>
            Войти через Google
          </button>
        </div>

        <div className="mt-8 p-4 bg-gray-700 rounded-lg text-sm text-gray-300">
          <h3 className="font-semibold text-white mb-2">Различия:</h3>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span><strong>Без входа:</strong> 1 чат, 3 вопроса</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-400 mt-1">•</span>
              <span><strong>С аккаунтом:</strong> неограниченные чаты и вопросы</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}