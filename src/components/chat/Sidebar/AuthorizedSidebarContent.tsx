import {LogOutIcon, PlusIcon} from "lucide-react";
import {useParams, useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import type {Chat} from "@/types";
import {toast} from "sonner";
import type {User} from "@supabase/supabase-js";
import {signOut} from "@/lib/authorization";
import {ChatList} from "@/components/chat/Sidebar/ChatList";

export function AuthorizedSidebarContent({user}: { user: User }) {
  const router = useRouter();
  const {id: chatId} = useParams<{ id: string | undefined }>();
  const {data: chats = [], isLoading} = useQuery<Chat[]>({
    queryKey: ['chats'],
    queryFn: () => fetch('/api/chats/authorized').then(res => res.json()),
  });

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Вы вышли из аккаунта');
      router.push('/');
    } catch {
      toast.error('Ошибка при выходе');
    }
  };

  const handleNewChat = () => {
    router.push('/chats');
  };

  const onChatClick = (chatId: string) => () => {
    router.push(`/chat/${chatId}`);
  }

  return (
    <>
      <div className="p-4">
        <button
          onClick={handleNewChat}
          className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <PlusIcon size={20}/>
          Новый чат
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        <ChatList isLoading={isLoading} chats={chats} onChatClick={onChatClick} currentChatId={chatId}/>
      </div>

      <div className="p-4 border-t border-gray-700 space-y-3">
        <div className="p-3 bg-gray-800 rounded">
          <p className="text-xs text-gray-400">Вход как</p>
          <p className="text-white text-sm font-medium truncate">{user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full p-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <LogOutIcon size={20}/>
          Выйти
        </button>
      </div>
    </>
  )
}