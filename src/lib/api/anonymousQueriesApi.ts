import {AnonymousQuery} from "@/types";
import {getHeaders} from "@/lib/utils";
import {getApiUrl} from "@/lib/api/getApiUrl";

export async function getAnonymousDataRequest(sessionId: string): Promise<AnonymousQuery | null> {
  try {
    const response = await fetch(getApiUrl('/api/anonymous_queries'), {headers: getHeaders(sessionId)})

    if (!response.ok) {
      console.error('Failed to fetch anonymous data:', response.statusText);
      return null;
    }

    const data: AnonymousQuery | null = await response.json();

    return data;
  } catch (error) {
    console.error('Error fetching anonymous data:', error);
    return null;
  }
}

export async function putAnonymousDataRequest(sessionId: string, body: string): Promise<void> {
  try {
    await fetch(getApiUrl('/api/anonymous_queries'), {
      method: 'PUT',
      headers: getHeaders(sessionId),
      body,
    });
  } catch (error) {
    console.error('Failed to save anonymous chat ID:', error);
    throw error;
  }
}

export async function patchAnonymousDataRequest(sessionId: string, body: string): Promise<void> {
  try {
    await fetch(getApiUrl('/api/anonymous_queries'), {
      method: 'PATCH',
      headers: getHeaders(sessionId),
      body,
    });
  } catch (error) {
    console.error('Failed to patch anonymous data:', error);
    throw error;
  }
}

export async function saveAnonymousChatIdRequest(sessionId: string, chatId: string): Promise<void> {
  try {
    await fetch(getApiUrl('/api/anonymous_queries'), {
      method: 'POST',
      headers: getHeaders(sessionId),
      body: JSON.stringify({chatId})
    })
  } catch (error) {
    console.error('Failed to save anonymous chat:', error);
    throw error;
  }
}