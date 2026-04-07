import {createClient} from '@supabase/supabase-js'

// ВАЖНО: Этот клиент обходит все RLS политики!
// Используем ТОЛЬКО на сервере, НИКОГДА не передаём в браузер
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,  // Отключаем авто-обновление токенов
      persistSession: false      // Не сохраняем сессию
    }
  }
)