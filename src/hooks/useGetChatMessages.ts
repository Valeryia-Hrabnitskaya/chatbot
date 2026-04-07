import {useQuery} from "@tanstack/react-query";
import {Message} from "@/types";

export const useGetChatMessages = (chatId: string | undefined | null) => {
  return useQuery<Message[]>({
    queryKey: ['messages', chatId],
    queryFn: () => fetch(`/api/messages?chatId=${chatId}`).then(res => res.json()),
    enabled: !!chatId,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}