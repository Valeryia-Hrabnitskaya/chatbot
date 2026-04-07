// Универсальная функция для формирования абсолютного URL для fetch
export function getApiUrl(path: string): string {
  if (typeof window !== 'undefined') {
    // На клиенте можно использовать относительный путь
    return path;
  }
  // На сервере нужен абсолютный путь
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  // Исключаем двойной слэш
  return baseUrl.replace(/\/$/, '') + (path.startsWith('/') ? path : `/${path}`);
}

