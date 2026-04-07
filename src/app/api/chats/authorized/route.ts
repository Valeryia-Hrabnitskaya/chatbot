import {createSupabaseServer} from '@/lib/supabase/server';
import {supabaseAdmin} from '@/lib/supabase/admin';
import {NextResponse} from 'next/server';

// api/chats/authorized - route to get all chats for the authenticated user
export async function GET() {
  const supabase = await createSupabaseServer();
  const {data: {user}} = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json([]);
  }

  const {data: chats, error} = await supabaseAdmin
    .from('chats')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', {ascending: false});

  if (error) {
    return NextResponse.json(
      {error: error.message},
      {status: 500}
    );
  }

  return NextResponse.json(chats);
}