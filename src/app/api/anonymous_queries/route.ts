import {NextRequest, NextResponse} from "next/server";
import {supabaseAdmin} from "@/lib/supabase/admin";

const SESSION_EXPIRY_HOURS = 24;

// api/anonymous_queries - route to get anonymous query by session ID
export async function GET(request: NextRequest) {
  try {
    const sessionId = request.headers.get('x-session-id');

    if (!sessionId) {
      return NextResponse.json(
        {error: 'Session ID is required'},
        {status: 400}
      );
    }

    const {data, error} = await supabaseAdmin
      .from('anonymous_queries')
      .select('*')
      .eq('session_id', sessionId)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        {error: error.message},
        {status: 500}
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Internal server error'},
      {status: 500}
    );
  }
}

// api/anonymous_queries - route to create anonymous query record for a session ID
export async function POST(request: NextRequest) {
  try {
    const sessionId = request.headers.get('x-session-id');
    const body = await request.json();
    const chatId = body.chatId;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000);

    if (!sessionId || !chatId) {
      return NextResponse.json(
        {error: 'Data is required'},
        {status: 400}
      );
    }

    const {error} = await supabaseAdmin
      .from('anonymous_queries')
      .upsert({
        session_id: sessionId,
        chat_id: chatId,
        count: 0,
        expires_at: expiresAt.toISOString()
      }, {
        onConflict: 'session_id',
        ignoreDuplicates: false
      });

    if (error) {
      return NextResponse.json(
        {error: error.message},
        {status: 500}
      );
    }
    return NextResponse.json({success: true});
  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Internal server error'},
      {status: 500}
    );
  }
}

// api/anonymous_queries - route to update anonymous query count and expiry for a session ID
export async function PUT(request: NextRequest) {
  try {
    const sessionId = request.headers.get('x-session-id');
    const body = await request.json();
    const count = body.count;
    const expiresAt = body.expiresAt;

    if (!sessionId || typeof count !== 'number' || !expiresAt) {
      return NextResponse.json(
        {error: 'sessionId, count, and expiresAt are required'},
        {status: 400}
      );
    }

    const {error} = await supabaseAdmin
      .from('anonymous_queries')
      .upsert({
        session_id: sessionId,
        count,
        expires_at: expiresAt
      }, {
        onConflict: 'session_id'
      });

    if (error) {
      return NextResponse.json(
        {error: error.message},
        {status: 500}
      );
    }
    return NextResponse.json({success: true});
  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Internal server error'},
      {status: 500}
    );
  }
}

// api/anonymous_queries - route to increment or set count for a session ID
export async function PATCH(request: NextRequest) {
  try {
    const sessionId = request.headers.get('x-session-id');
    const body = await request.json();
    const count = body.count;

    if (!sessionId || typeof count !== 'number') {
      return NextResponse.json(
        {error: 'sessionId and count are required'},
        {status: 400}
      );
    }

    const {error} = await supabaseAdmin
      .from('anonymous_queries')
      .update({count})
      .eq('session_id', sessionId);

    if (error) {
      return NextResponse.json(
        {error: error.message},
        {status: 500}
      );
    }

    return NextResponse.json({success: true});
  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Internal server error'},
      {status: 500}
    );
  }
}
