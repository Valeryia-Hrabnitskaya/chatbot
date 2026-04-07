import {useMutation, useQueryClient} from '@tanstack/react-query';
import {createChatRequest} from "@/lib/api/chatApi";

export function useCreateChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({sessionId, content}: { sessionId?: string; content?: string } = {}) => {
      const isAnonymous = !!sessionId;
      const data = await createChatRequest(content, sessionId);

      return {...data, isAnonymous};
    },
    onSuccess: async (data) => {
      if (!data.isAnonymous) {
        await queryClient.invalidateQueries({queryKey: ['chats']});
      }
    }
  });
}

