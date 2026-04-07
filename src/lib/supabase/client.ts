import {createBrowserClient} from '@supabase/ssr'

// Этот клиент используется на клиенте (в браузере)
// Для получения текущего пользователя и Realtime подписок
export const supabaseClient = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)