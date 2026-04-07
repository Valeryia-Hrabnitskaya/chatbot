import {createSupabaseServer} from '@/lib/supabase/server';
import {supabaseAdmin} from '@/lib/supabase/admin';
import {NextRequest, NextResponse} from 'next/server';
import {buildChatTitle, getInitialChatTitle} from "@/lib/utils";

// api/chat/authorized - route to create a new chat for authenticated users
export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServer();
    const {data: {user}} = await supabase.auth.getUser();

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {error: 'Server configuration error: Missing SERVICE_ROLE_KEY'},
        {status: 500}
      );
    }

    if (!user) {
      return NextResponse.json(
        {error: 'Not authenticated'},
        {status: 500}
      );
    }

    try {
      const body = await request.json();
      const content = body.content || '';
      const title = buildChatTitle(content.trim())

      const {data: chat, error: insertError} = await supabaseAdmin
        .from('chats')
        .insert({
          user_id: user.id,
          title,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (insertError) {
        return NextResponse.json(
          {error: insertError.message, details: insertError.details},
          {status: 500}
        );
      }

      if (!chat) {
        return NextResponse.json(
          {error: 'Failed to create chat'},
          {status: 500}
        );
      }

      return NextResponse.json(chat);
    } catch {
      const {data: chat, error: insertError} = await supabaseAdmin
        .from('chats')
        .insert({
          user_id: user.id,
          title: getInitialChatTitle(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (insertError) {
        return NextResponse.json(
          {error: insertError.message, details: insertError.details},
          {status: 500}
        );
      }

      if (!chat) {
        return NextResponse.json(
          {error: 'Failed to create chat'},
          {status: 500}
        );
      }

      return NextResponse.json(chat);
    }

  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Internal server error'},
      {status: 500}
    );
  }
}