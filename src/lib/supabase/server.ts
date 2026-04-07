import {createServerClient} from '@supabase/ssr'
import {cookies} from 'next/headers'

// Этот клиент используется в Server Components и API маршрутах
export async function createSupabaseServer() {
  // В Next.js 15 cookies() — асинхронная функция!
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          cookieStore.set({name, value, ...options})
        },
        remove(name: string, options: any) {
          cookieStore.set({name, value: '', ...options})
        },
      },
    }
  )
}