# Chatbot Project

## Описание

Чатбот с поддержкой анонимных и авторизованных пользователей. Анонимные пользователи могут создать один чат и отправить до 3 сообщений. После авторизации лимиты снимаются. Поддерживается отправка изображений.

## Стек
- Next.js (App Router)
- Supabase (Postgres, Storage)
- @tanstack/react-query
- TypeScript

## Быстрый старт

1. Клонируйте репозиторий:
   ```bash
   git clone <your-repo-url>
   cd chatbot
   ```
2. Установите зависимости:
   ```bash
   npm install
   # или
   yarn install
   ```
3. Создайте файл `.env.local` и добавьте переменные:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   MISTRAL_API_KEY=your-mistral-api-key
   ```
4. Запустите проект:
   ```bash
   npm run dev
   ```
5. Откройте [http://localhost:3000](http://localhost:3000)

## Настройка Supabase

1. Создайте проект в [Supabase](https://supabase.com/).
2. Выполните миграцию из файла `migrations/001_init.sql` (см. ниже).
3. Отключите RLS для всех таблиц (или настройте только для realtime).

## Миграции

Файл миграции: `migrations/001_init.sql`

## Структура БД

- `chats` — чаты пользователей
- `messages` — сообщения в чатах
- `anonymous_queries` — лимиты для анонимных сессий

## API
- Все обращения к БД только через API-роуты (`/api/*`).
- Нет прямого доступа к Supabase из компонентов.
