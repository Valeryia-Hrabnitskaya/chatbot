import {MessageSquareIcon} from "lucide-react";
import type {Chat} from "@/types";

type ChatListProps = {
  isLoading: boolean;
  chats: Chat[];
  onChatClick: (chatId: string) => () => void;
  currentChatId: string | undefined;
};

export function ChatList({isLoading, chats, onChatClick, currentChatId}: ChatListProps) {
  if (isLoading) {
    return (
      <div className="p-4 text-gray-400 text-center text-sm">
        <div className="text-white text-lg">Загрузка...</div>
      </div>
    )
  }

  if (chats.length === 0) {
    return (
      <div className="p-4 text-gray-400 text-center text-sm">
        Нет чатов<br/>
        Создайте первый!
      </div>
    )
  }

  return chats.map((chat) => (
    <button
      key={chat.id}
      onClick={onChatClick(chat.id)}
      className={`w-full p-3 mb-2 text-left rounded-lg transition-colors flex items-center gap-3 ${
        currentChatId === chat.id ? 'bg-gray-700' : 'hover:bg-gray-800'
      }`}
    >
      <MessageSquareIcon size={18}/>
      <span className="truncate text-sm">{chat.title}</span>
    </button>
  ))
}