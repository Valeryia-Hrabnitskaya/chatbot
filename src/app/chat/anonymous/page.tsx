'use client';

import {Sidebar} from '@/components/chat/Sidebar';
import {MessageList} from '@/components/chat/MessageList';
import {MessageInput} from '@/components/chat/MessageInput';
import {LimitExceededMessage} from '@/components/chat/LimitExceededMessage';
import {useAnonymousChat} from '@/hooks/useAnonymousChat';
import {useAnonymousChatStream} from '@/hooks/useAnonymousChatStream';
import {useGetChatMessages} from "@/hooks/useGetChatMessages";

export default function AnonymousChatPage() {
  const {
    chatId,
    remainingQueries,
    setRemainingQueries,
    isLimitExceeded,
    setIsLimitExceeded,
    isLoading,
    createChatIfNeeded,
  } = useAnonymousChat();

  const {data: messages = []} = useGetChatMessages(chatId);

  const onLimitExceeded = () => {
    setIsLimitExceeded(true);
    setRemainingQueries(0);
  }

  const onRemainingQueriesUpdate = (remaining: number) => {
    setRemainingQueries(remaining);

    if (remaining <= 0) {
      setIsLimitExceeded(true);
    }
  }

  const {streamingMessage, sendMessage, stopGeneration} = useAnonymousChatStream({
    chatId,
    onLimitExceeded,
    onRemainingQueriesUpdate,
    createChatIfNeeded
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-white text-lg">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar user={null}/>

      <main className="flex-1 flex flex-col">
        <header className="border-b p-4 bg-white flex justify-between items-center h-[64px]">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold">Анонимный чат</h1>
            {remainingQueries !== null && (
              <span className="text-sm text-gray-600 bg-blue-100 px-3 py-1 rounded">
                Осталось вопросов: {remainingQueries}
              </span>
            )}
          </div>
          {streamingMessage && (
            <button
              onClick={stopGeneration}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
            >
              Остановить
            </button>
          )}
        </header>

        <MessageList messages={messages} streamingMessage={streamingMessage}/>

        {isLimitExceeded && <LimitExceededMessage/>}

        <MessageInput
          onSend={sendMessage}
          isLoading={!!streamingMessage}
          disabled={isLimitExceeded}
        />
      </main>
    </div>
  );
}
