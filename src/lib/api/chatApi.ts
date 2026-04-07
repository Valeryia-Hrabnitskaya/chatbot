import {AnonymousSessionData} from "@/types";
import {getHeaders} from "@/lib/utils";

export async function getAnonymousChatRequest(sessionId: string): Promise<AnonymousSessionData> {
  const response = await fetch('/api/chat/anonymous', {headers: getHeaders(sessionId)});

  if (!response.ok) {
    throw new Error('Failed to fetch anonymous chat info');
  }

  return response.json();
}

export async function createChatRequest(content: string = '', sessionId?: string) {
  const isAnonymous = !!sessionId;
  const endpoint = isAnonymous ? '/api/chat/anonymous' : '/api/chat/authorized';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: getHeaders(sessionId),
    body: JSON.stringify({content})
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to create chat');
  }

  return response.json();
}