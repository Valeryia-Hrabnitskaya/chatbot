import {supabaseClient} from "@/lib/supabase/client";

export async function signInWithGoogle() {
  await supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/chats`
    }
  });
}

export async function signOut() {
  await supabaseClient.auth.signOut();
}

export async function getCurrentUser() {
  const {data: {session}} = await supabaseClient.auth.getSession();

  return session?.user || null;
}