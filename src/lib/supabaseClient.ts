'use client';

import { createClient, type Session, type SupabaseClient, type AuthChangeEvent } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabaseClient: SupabaseClient | null = null;

const ensureSupabaseClient = (): SupabaseClient => {
  if (supabaseClient) return supabaseClient;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase environment variables are missing');
  }
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // Redirect URLs are processed explicitly by /auth/complete and
      // /reset-password, avoiding duplicate PKCE exchanges during hydration.
      detectSessionInUrl: false,
    },
  });
  return supabaseClient;
};

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (ensureSupabaseClient() as any)[prop];
  },
});

export async function signUp(email: string, password: string, metadata?: Record<string, unknown>) {
  return ensureSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  });
}

export async function signIn(email: string, password: string) {
  return ensureSupabaseClient().auth.signInWithPassword({ email, password });
}

export async function signOut() {
  try {
    const { error } = await ensureSupabaseClient().auth.signOut();
    if (error) {
      if (error?.message?.includes('session missing') || error?.message?.includes('session_missing')) {
        console.debug('[Auth] Session already cleared, sign out complete');
        return { error: null };
      }
      return { error };
    }
    return { error: null };
  } catch (error) {
    // Gracefully handle session already gone (AuthSessionMissingError)
    if (error?.message?.includes('session missing') || error?.message?.includes('session_missing')) {
      console.debug('[Auth] Session already cleared, sign out complete');
      return { error: null };
    }
    return { error };
  }
}

export async function getSession(): Promise<Session | null> {
  const { data, error } = await ensureSupabaseClient().auth.getSession();
  if (error) throw error;
  return data.session ?? null;
}

export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return session?.access_token ?? null;
}

export function onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void) {
  return ensureSupabaseClient().auth.onAuthStateChange(callback);
}
