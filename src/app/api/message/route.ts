import {supabaseAdmin} from '@/lib/supabase/admin';
import {NextRequest} from 'next/server';
import {streamMistral} from "@/lib/ai";
import {checkAnonymousQueryLimit, incrementAnonymousQueryCount,} from "@/lib/anonymousQueries";
import {createSupabaseServer} from "@/lib/supabase/server";
import {ChatMessage} from "@/types";

// api/message - route to handle chat messages, stream AI responses, and enforce anonymous query limits
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {messages, chatId} = body as { messages: ChatMessage[]; chatId: string };

    if (!messages || !chatId) {
      return Response.json(
        {error: 'messages and chatId are required'},
        {status: 400}
      );
    }

    const supabase = await createSupabaseServer();
    const {data: {user}} = await supabase.auth.getUser();

    let remainingQueries: number | null = null;

    if (!user) {
      const sessionId = req.headers.get('x-session-id');

      if (!sessionId) {
        return Response.json(
          {error: 'Session ID is required for anonymous users'},
          {status: 400}
        );
      }

      const limitCheck = await checkAnonymousQueryLimit(sessionId);

      if (!limitCheck.allowed) {
        return Response.json(
          {error: `Anonymous query limit exceeded. Limit: 3. Try again after ${limitCheck.expiresAt}`},
          {status: 429}
        );
      }

      remainingQueries = limitCheck.remaining - 1;
      await incrementAnonymousQueryCount(sessionId);
    }

    const lastMessage = messages[messages.length - 1];
    await supabaseAdmin.from('messages').insert({
      chat_id: chatId,
      role: lastMessage.role,
      content: lastMessage.content
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';

        try {
          if (remainingQueries !== null) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({remainingQueries})}\n\n`));
          }

          const mistralMessages = (messages ?? []).map(({role, content}: ChatMessage) => ({role, content}));

          await streamMistral(mistralMessages, (chunk) => {
            fullResponse += chunk;
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({chunk})}\n\n`));
          });

          await supabaseAdmin.from('messages').insert({
            chat_id: chatId,
            role: 'assistant',
            content: fullResponse
          });
          await supabaseAdmin.from('chats').update({updated_at: new Date().toISOString()}).eq('id', chatId);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({done: true})}\n\n`));
          controller.close();
        } catch (error) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({error: error instanceof Error ? error.message : 'Failed to get response'})}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    return Response.json(
      {error: error instanceof Error ? error.message : 'Failed to process chat'},
      {status: 500}
    );
  }
}