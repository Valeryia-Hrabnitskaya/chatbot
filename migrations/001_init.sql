-- Миграция для инициализации структуры БД чатбота

-- Таблица чатов
CREATE TABLE IF NOT EXISTS chats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Таблица сообщений
CREATE TABLE IF NOT EXISTS messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id uuid REFERENCES chats(id) ON DELETE CASCADE,
    role text NOT NULL, -- 'user' или 'assistant'
    content text,
    image_url text,
    created_at timestamptz DEFAULT now()
);

-- Таблица лимитов для анонимных пользователей
CREATE TABLE IF NOT EXISTS anonymous_queries (
    session_id text PRIMARY KEY,
    chat_id uuid REFERENCES chats(id) ON DELETE SET NULL,
    count integer NOT NULL DEFAULT 0,
    expires_at timestamptz
);

-- Индексы для производительности
CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_anonymous_queries_expires_at ON anonymous_queries(expires_at);

