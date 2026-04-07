export const getInitialChatTitle = () => {
  return 'Новый чат';
}

export const buildChatTitle = (text: string) => {
  const initialTitle = getInitialChatTitle();

  if (!text) return initialTitle;

  const cleaned = text.replace(/\s+/g, ' ').trim();

  if (!cleaned) return initialTitle;

  return cleaned.slice(0, 10);
};

export function getHeaders(sessionId?: string) {
  const headers: Record<string, string> = {'Content-Type': 'application/json'};

  if (sessionId) {
    headers['x-session-id'] = sessionId;
  }

  return headers;
}
