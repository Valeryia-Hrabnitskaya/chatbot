# CODEBASE MAP

> Generated: 2026-05-21. Assumptions are marked with `[assumed]`.

---

## Repository Purpose

A full-stack AI chatbot web application built with Next.js and Supabase. Supports two modes:

- **Anonymous** — up to 3 messages per session, no registration required, single shared chat tracked by session ID.
- **Authenticated** — unlimited chats and messages, chat history in sidebar, per-user isolation via Supabase Auth.

AI responses are streamed in real time via the Mistral API (`mistral-tiny` model).

---

## Tech Stack

| Layer            | Technology                                      |
|------------------|-------------------------------------------------|
| Framework        | Next.js 16 (App Router)                         |
| Language         | TypeScript 5                                    |
| UI               | React 19                                        |
| Styling          | Tailwind CSS 4                                  |
| Database         | Supabase (PostgreSQL)                           |
| Auth             | Supabase Auth (`@supabase/ssr`)                 |
| AI               | Mistral API (`mistral-tiny`, streaming)         |
| Server state     | TanStack React Query 5                          |
| Forms            | React Hook Form + Zod                           |
| Notifications    | Sonner (toast)                                  |
| Icons            | Lucide React                                    |
| Markdown render  | react-markdown                                  |
| Package manager  | npm                                             |

---

## Folder Structure

```
./
├── migrations/
│   └── 001_init.sql              # DB schema: chats, messages, anonymous_queries
├── public/                       # Static SVG assets
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx            # Root layout (Inter font, Providers wrapper)
│   │   ├── page.tsx              # Home / landing page
│   │   ├── globals.css           # Global Tailwind styles
│   │   ├── providers.tsx         # QueryClientProvider + Sonner Toaster
│   │   ├── api/                  # API Route Handlers (server-only)
│   │   │   ├── anonymous_queries/route.ts   # GET / POST / PATCH anonymous session
│   │   │   ├── chat/
│   │   │   │   ├── anonymous/route.ts       # POST: send anon message + stream AI
│   │   │   │   └── authorized/route.ts      # POST: send authed message + stream AI
│   │   │   ├── chats/
│   │   │   │   └── authorized/route.ts      # GET: list chats for authed user
│   │   │   ├── message/route.ts             # POST: save single message (with image)
│   │   │   └── messages/route.ts            # GET: fetch messages for a chat
│   │   ├── chat/
│   │   │   ├── anonymous/page.tsx           # Anonymous chat UI
│   │   │   └── [id]/page.tsx                # Authenticated chat UI (dynamic)
│   │   └── chats/
│   │       └── page.tsx                     # Chat list page [assumed redirect/guard]
│   ├── components/
│   │   └── chat/
│   │       ├── Sidebar/
│   │       │   ├── Sidebar.tsx                  # Shell: renders anon or authed content
│   │       │   ├── AnonymousSidebarContent.tsx  # Login button, session info
│   │       │   ├── AuthorizedSidebarContent.tsx # New chat button + ChatList
│   │       │   ├── ChatList.tsx                 # List of chats with links
│   │       │   └── index.ts                     # Re-export barrel
│   │       ├── MessageBubble.tsx            # Single message (user / assistant, image support)
│   │       ├── MessageInput.tsx             # Textarea + image attach/paste + send
│   │       ├── MessageList.tsx              # Scrollable list of MessageBubbles
│   │       └── LimitExceededMessage.tsx     # Shown when anon limit is reached
│   ├── hooks/
│   │   ├── useAnonymousChat.ts          # Anon session state: chatId, limit, send
│   │   ├── useAnonymousChatStream.ts    # Streams AI response for anon sessions
│   │   ├── useChatStream.ts             # Streams AI response for authed sessions
│   │   ├── useCreateChat.ts             # Mutation: create new authed chat
│   │   └── useGetChatMessages.ts        # Query: fetch messages by chatId
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── admin.ts         # Service-role client — SERVER ONLY
│   │   │   ├── server.ts        # SSR-aware client (cookie-based auth)
│   │   │   └── client.ts        # Browser client (public anon key)
│   │   ├── api/                 # Client-side fetch wrappers
│   │   │   ├── getApiUrl.ts     # Resolves absolute URL (SSR) or relative (client)
│   │   │   ├── anonymousQueriesApi.ts  # GET/POST/PATCH /api/anonymous_queries
│   │   │   ├── chatApi.ts       # GET/POST /api/chats/authorized
│   │   │   └── messageApi.ts    # GET /api/messages, POST /api/message
│   │   ├── ai.ts                # streamMistral(): calls Mistral API with SSE streaming
│   │   ├── anonymousQueries.ts  # Server-side limit logic (check / increment / create)
│   │   ├── authorization.ts     # getUser() helper via Supabase server client
│   │   ├── sessionStorage.ts    # getOrCreateSessionId() — browser sessionStorage
│   │   ├── streamUtils.ts       # Shared SSE/stream parsing utilities
│   │   └── utils.ts             # General helpers (cn, etc.)
│   └── types/
│       └── index.ts             # Chat, Message, AnonymousQuery, ChatMessage, etc.
├── docs/
│   ├── CODEBASE_MAP.md
│   └── PROJECT_TREE.md
├── .github/prompts/Cartograph.prompt.md
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── AGENTS.md
└── CLAUDE.md
```

---

## App Entry Points

| File                                  | Role                                                             |
|---------------------------------------|------------------------------------------------------------------|
| `src/app/layout.tsx`                  | Root layout — applies font, wraps tree in `<Providers>`         |
| `src/app/providers.tsx`               | Client boundary — `QueryClientProvider` + `Toaster`            |
| `src/app/page.tsx`                    | Landing page — choice between anonymous chat and login [assumed]|
| `src/app/chat/anonymous/page.tsx`     | Anonymous chat session entry point                              |
| `src/app/chat/[id]/page.tsx`          | Authenticated chat entry point, receives `id` param            |

---

## Routing Structure

### Pages

| Route             | Component                           | Description                             |
|-------------------|-------------------------------------|-----------------------------------------|
| `/`               | `app/page.tsx`                      | Home / landing                          |
| `/chats`          | `app/chats/page.tsx`                | Auth-protected chat list [assumed]      |
| `/chat/anonymous` | `app/chat/anonymous/page.tsx`       | Anonymous chat (3-message limit)        |
| `/chat/[id]`      | `app/chat/[id]/page.tsx`            | Specific authenticated chat             |

### API Routes

| Method | Path                        | Description                                             |
|--------|-----------------------------|---------------------------------------------------------|
| GET    | `/api/anonymous_queries`    | Get anonymous session record by `x-session-id` header  |
| POST   | `/api/anonymous_queries`    | Create new anonymous session record                     |
| PATCH  | `/api/anonymous_queries`    | Increment query count for a session                     |
| POST   | `/api/chat/anonymous`       | Send anon message → stream Mistral AI response          |
| POST   | `/api/chat/authorized`      | Send authed message → stream Mistral AI response        |
| GET    | `/api/chats/authorized`     | Fetch all chats for authenticated user                  |
| GET    | `/api/messages`             | Fetch messages for a given `chatId`                     |
| POST   | `/api/message`              | Save a single message (supports `image` binary upload)  |

---

## Components Hierarchy

```
RootLayout (layout.tsx)  [server]
└── Providers (providers.tsx)  [client]
    ├── page.tsx
    │
    ├── chat/anonymous/page.tsx  [client]
    │   ├── Sidebar
    │   │   └── AnonymousSidebarContent  (login button)
    │   ├── MessageList
    │   │   └── MessageBubble  (× N, supports image_url)
    │   ├── MessageInput  (textarea, image paste/attach, send)
    │   └── LimitExceededMessage  (shown when remaining === 0)
    │
    └── chat/[id]/page.tsx  [client]
        ├── Sidebar
        │   └── AuthorizedSidebarContent
        │       └── ChatList  (links to /chat/[id])
        ├── MessageList
        │   └── MessageBubble  (× N)
        └── MessageInput
```

---

## State Management

| Concern                        | Mechanism                                              |
|--------------------------------|--------------------------------------------------------|
| Server state (messages, chats) | TanStack React Query (`useQuery` / `useMutation`)      |
| Anonymous session state        | `useAnonymousChat` hook + React `useState`             |
| Session ID persistence         | `lib/sessionStorage.ts` → browser `sessionStorage`    |
| Streaming AI chunks            | Local `useState` updated via `onChunk` callback        |
| Toasts / notifications         | Sonner `toast()` calls                                 |
| Auth state                     | Supabase Auth (server-side cookie session)             |

---

## API Layer

### Route Handler pattern (server-side)

```ts
export async function METHOD(request: NextRequest) {
  // 1. Extract & validate input (headers, body, params)
  // 2. Auth check via lib/authorization.ts OR x-session-id header
  // 3. DB operation via supabaseAdmin (lib/supabase/admin.ts)
  // 4. Return NextResponse.json({ ... })
}
```

**Auth headers:**

| Header         | Routes                              | Description                        |
|----------------|-------------------------------------|------------------------------------|
| `x-session-id` | anonymous_queries, chat/anonymous   | Identifies browser session         |
| Cookie session | authorized routes                   | Managed by `@supabase/ssr`         |

### Client-side fetch wrappers (`src/lib/api/`)

| File                     | Functions                                                                      |
|--------------------------|--------------------------------------------------------------------------------|
| `getApiUrl.ts`           | `getApiUrl(path)` — absolute on SSR, relative on client                       |
| `anonymousQueriesApi.ts` | `getAnonymousDataRequest`, `createAnonymousQueryRequest`, `incrementAnonymousQueryCountRequest` |
| `chatApi.ts`             | `getChatsRequest`, `createChatRequest`                                         |
| `messageApi.ts`          | `getMessagesRequest`, `saveMessageRequest`                                     |

---

## Supabase Clients

| File                     | Context          | Key type           | Notes                                  |
|--------------------------|------------------|--------------------|----------------------------------------|
| `lib/supabase/admin.ts`  | Server only      | `SERVICE_ROLE_KEY` | ⚠️ Never import in client components  |
| `lib/supabase/server.ts` | Server / SSR     | Cookie-based auth  | Used in `authorization.ts`             |
| `lib/supabase/client.ts` | Browser          | `ANON_KEY`         | Safe for client-side reads [assumed]   |

---

## Data Flow

### Authenticated message send

```
MessageInput (user types + optional image)
  └──> useChatStream.sendMessage()
        ├──> POST /api/message          (save user message + upload image to Storage)
        └──> POST /api/chat/authorized  (stream AI response)
              └──> lib/ai.ts → streamMistral() → Mistral API (SSE)
                    └──> chunks streamed back to client
                          └──> React Query cache updated with AI message
```

### Anonymous message send

```
MessageInput
  └──> useAnonymousChat.handleSendMessage()
        ├──> lib/sessionStorage.ts       (getOrCreateSessionId)
        ├──> createChatIfNeeded()        (POST /api/chats/authorized — first msg only)
        ├──> POST /api/message           (save user message)
        ├──> useAnonymousChatStream      (POST /api/chat/anonymous → streamMistral)
        └──> PATCH /api/anonymous_queries (increment count)
              └──> LimitExceededMessage rendered when remaining === 0
```

---

## Database Schema

Defined in `migrations/001_init.sql`:

| Table               | Key Columns                                                                                    |
|---------------------|-----------------------------------------------------------------------------------------------|
| `chats`             | `id` uuid PK, `user_id` → auth.users, `title` text, `created_at`, `updated_at`               |
| `messages`          | `id` uuid PK, `chat_id` → chats, `role` (user/assistant), `content` text, `image_url` text, `created_at` |
| `anonymous_queries` | `session_id` text PK, `chat_id` → chats, `count` int, `expires_at` timestamptz               |

**Indexes:** `idx_chats_user_id`, `idx_messages_chat_id`, `idx_anonymous_queries_expires_at`

> RLS is disabled — access control is enforced entirely at the API route layer using the service-role client.

---

## Shared Utilities

| File                      | Purpose                                                        |
|---------------------------|----------------------------------------------------------------|
| `lib/ai.ts`               | `streamMistral()` — raw SSE fetch to Mistral API              |
| `lib/anonymousQueries.ts` | Server-side: check limit, increment count, create record       |
| `lib/authorization.ts`    | `getUser()` — extracts user from Supabase SSR session         |
| `lib/sessionStorage.ts`   | `getOrCreateSessionId()` — browser-only, uses `sessionStorage`|
| `lib/streamUtils.ts`      | Shared SSE chunk parsing helpers                               |
| `lib/utils.ts`            | `cn()` (Tailwind class merge) and other general helpers        |

---

## Environment Variables

| Variable                        | Used In                   | Description                                                            |
|---------------------------------|---------------------------|------------------------------------------------------------------------|
| `NEXT_PUBLIC_SUPABASE_URL`      | `lib/supabase/client.ts`  | Public Supabase project URL                                            |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `lib/supabase/client.ts`  | Public anon key (browser-safe)                                         |
| `SUPABASE_URL`                  | `lib/supabase/admin.ts`   | Supabase project URL (server)                                          |
| `SUPABASE_SERVICE_ROLE_KEY`     | `lib/supabase/admin.ts`   | Service role key — **never expose to client**                          |
| `MISTRAL_API_KEY`               | `lib/ai.ts`               | Mistral AI API key — server only                                       |
| `NEXT_PUBLIC_SITE_URL`          | `lib/api/getApiUrl.ts`    | Base URL for absolute fetch in SSR (e.g. `https://yourdomain.com`)    |

---

## External Integrations

| Service    | Purpose                                              | Notes                         |
|------------|------------------------------------------------------|-------------------------------|
| Supabase   | PostgreSQL DB, Auth, Storage (image uploads)         | Service role used server-side |
| Mistral AI | LLM streaming responses (`mistral-tiny` model)       | Direct SSE fetch, server-only |

---

## Build and Deployment

```bash
npm install       # Install dependencies
npm run dev       # Start dev server (localhost:3000)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # ESLint check
```

- Deployment target: **Vercel** [assumed based on `vercel.svg` in `/public`]
- API routes run as serverless functions
- `SUPABASE_SERVICE_ROLE_KEY` and `MISTRAL_API_KEY` must be set as **server-side env vars** (never `NEXT_PUBLIC_`)
- A Supabase Storage bucket must exist and allow service-role uploads for image messages

---

## Important Dependencies

| Package                  | Version   | Purpose                               |
|--------------------------|-----------|---------------------------------------|
| `next`                   | 16.2.1    | Framework (App Router)                |
| `react`                  | 19.2.4    | UI rendering                          |
| `@supabase/supabase-js`  | ^2.101.0  | Supabase client                       |
| `@supabase/ssr`          | ^0.10.0   | Cookie-based SSR auth                 |
| `@mistralai/mistralai`   | ^2.1.2    | Mistral SDK (installed, partially used)|
| `@tanstack/react-query`  | ^5.95.2   | Server state / caching                |
| `react-hook-form`        | ^7.72.0   | Form handling                         |
| `zod`                    | ^4.3.6    | Schema validation                     |
| `sonner`                 | ^2.0.7    | Toast notifications                   |
| `react-markdown`         | ^10.1.0   | Render assistant markdown responses   |
| `lucide-react`           | ^1.7.0    | UI icons                              |
| `uuid`                   | ^13.0.0   | Generate session/entity IDs           |
| `tailwindcss`            | ^4        | Utility-first CSS                     |

---

## Risks and Technical Debt

| Risk                                                         | Severity | Notes                                                                   |
|--------------------------------------------------------------|----------|-------------------------------------------------------------------------|
| `lib/supabase/admin.ts` accidentally imported client-side    | High     | Exposes `SERVICE_ROLE_KEY` — add ESLint `no-restricted-imports` rule   |
| No RLS on Supabase tables                                    | High     | All access control lives in API routes; a logic error = full DB access |
| Anonymous session expiry not enforced on every read          | Medium   | `expires_at` is stored but not always validated [assumed]              |
| `mistral-tiny` model lacks vision support                    | Medium   | Images are stored and displayed but not sent to the AI model           |
| `@mistralai/mistralai` SDK installed but `ai.ts` uses raw `fetch` | Low | Dead SDK surface — migrate to it or remove                        |
| `openai` package installed but not used                      | Low      | Dead dependency — remove from `package.json`                           |
| No request-level rate limiting for authenticated users       | Medium   | Authenticated users can flood the Mistral API without restriction      |
| No error logging / monitoring service                        | Low      | Add Sentry or similar for production observability                     |
| `sessionStorage.ts` is browser-only                         | Medium   | Must not be called in SSR context; verify all call sites               |

