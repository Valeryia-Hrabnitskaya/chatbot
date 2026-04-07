import {supabaseAdmin} from '@/lib/supabase/admin';
import {NextRequest, NextResponse} from 'next/server';
import {checkAnonymousQueryLimit, getAnonymousChatId} from "@/lib/anonymousQueries";
import {getInitialChatTitle} from "@/lib/utils";
import {saveAnonymousChatIdRequest} from "@/lib/api/anonymousQueriesApi";

// api/chat/anonymous - route to create a new chat for anonymous users with query limits
export async function POST(request: NextRequest) {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {error: 'Server configuration error: Missing SERVICE_ROLE_KEY'},
        {status: 500}
      );
    }

    const sessionId = request.headers.get('x-session-id');

    if (!sessionId) {
      return NextResponse.json(
        {error: 'Session ID is required for anonymous users'},
        {status: 400}
      );
    }

    const limitCheck = await checkAnonymousQueryLimit(sessionId);

    if (!limitCheck.allowed) {
      return NextResponse.json(
        {error: `Anonymous query limit exceeded. Limit: 3. Try again after ${limitCheck.expiresAt}`},
        {status: 429}
      );
    }

    const {data: chat, error: insertError} = await supabaseAdmin
      .from('chats')
      .insert({
        user_id: null,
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

    await saveAnonymousChatIdRequest(sessionId, chat.id);

    return NextResponse.json({
      ...chat,
      isAnonymous: true,
      remaining: limitCheck.remaining - 1
    });
  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Internal server error'},
      {status: 500}
    );
  }
}

// api/chat/anonymous - route to get the current chat ID for an anonymous user and check query limits
export async function GET(request: NextRequest) {
  try {
    const sessionId = request.headers.get('x-session-id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    const chatId = await getAnonymousChatId(sessionId);
    const limitInfo = await checkAnonymousQueryLimit(sessionId);

    return NextResponse.json({
      chatId,
      remaining: limitInfo.remaining,
      allowed: limitInfo.allowed
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}