import {AnonymousQueryLimitCheckResult} from "@/types";
import {getAnonymousDataRequest, patchAnonymousDataRequest, putAnonymousDataRequest} from "@/lib/api/anonymousQueriesApi";

const ANONYMOUS_QUERY_LIMIT = 3;
const SESSION_EXPIRY_HOURS = 24;

export async function getAnonymousChatId(sessionId: string): Promise<string> {
  try {
    const record = await getAnonymousDataRequest(sessionId);

    return record?.chat_id || '';
  } catch (error) {
    console.error('Failed to get chat_id:', error);
    return '';
  }
}

export async function checkAnonymousQueryLimit(sessionId: string): Promise<AnonymousQueryLimitCheckResult> {
  try {
    const record = await getAnonymousDataRequest(sessionId);

    if (!record) {
      return {
        allowed: true,
        remaining: ANONYMOUS_QUERY_LIMIT,
        expiresAt: null
      };
    }

    const now = new Date();

    if (record.expires_at && new Date(record.expires_at) < now) {
      return {
        allowed: true,
        remaining: ANONYMOUS_QUERY_LIMIT,
        expiresAt: null
      };
    }

    const currentCount = record?.count || 0;
    const allowed = currentCount < ANONYMOUS_QUERY_LIMIT;
    const remaining = Math.max(0, ANONYMOUS_QUERY_LIMIT - currentCount);

    return {
      allowed,
      remaining,
      expiresAt: record?.expires_at || null
    };
  } catch (error) {
    console.error('Failed to check anonymous query limit:', error);
    throw error;
  }
}

export async function incrementAnonymousQueryCount(sessionId: string): Promise<void> {
  try {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000);

    const record = await getAnonymousDataRequest(sessionId);

    const isExpired = record?.expires_at && new Date(record.expires_at) < now;

    if (!record || isExpired) {
      const body = JSON.stringify({
        count: 1,
        expiresAt: expiresAt.toISOString()
      });

      await putAnonymousDataRequest(sessionId, body);
    } else {
      const body = JSON.stringify({count: record.count + 1})
      
      await patchAnonymousDataRequest(sessionId, body);
    }
  } catch (error) {
    console.error('Failed to increment anonymous query count:', error);
    throw error;
  }
}
