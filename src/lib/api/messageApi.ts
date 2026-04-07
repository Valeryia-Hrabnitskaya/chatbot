import {getHeaders} from "@/lib/utils";
import {Message} from "@/types";

type AddAuthorizedMessageParams = {
  messages: Message[];
  chatId: string;
  signal: AbortSignal;
  sessionId?: string;
}

export async function addMessageRequest({messages, chatId, signal, sessionId}: AddAuthorizedMessageParams) {
  return fetch('/api/message', {
    method: 'POST',
    headers: getHeaders(sessionId),
    body: JSON.stringify({messages, chatId}),
    signal
  })
}