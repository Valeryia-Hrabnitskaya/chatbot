import { supabaseAdmin } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';

// api/messages - route to fetch messages for a given chatId
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const chatId = searchParams.get('chatId');

  if (!chatId) {
    return NextResponse.json(
      { error: 'chatId is required' },
      { status: 400 }
    );
  }

  const { data: messages } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });

  return NextResponse.json(messages);
}