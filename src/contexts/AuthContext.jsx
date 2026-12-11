'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getSession, onAuthStateChange, signIn, signOut as supabaseSignOut, signUp } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      try {
        const existingSession = await getSession();
        if (!isMounted) return;
        setSession(existingSession);
        setUser(existingSession?.user ?? null);
      } catch (error) {
        console.error('Failed to load auth session', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadSession();

    const { data } = onAuthStateChange((_, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      data?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.access_token) return;

    const syncRoleCookie = async () => {
      try {
        await fetch('/api/auth/role-cookie', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`
          },
          credentials: 'include'
        });
      } catch (error) {
        console.warn('Failed to sync role cookie', error);
      }
    };

    syncRoleCookie();
  }, [session?.access_token]);

  const handleSignIn = useCallback(async (email, password) => {
    const { error } = await signIn(email, password);
    if (error) throw error;
  }, []);

  const handleSignUp = useCallback(async (email, password, metadata) => {
    const { error } = await signUp(email, password, metadata);
    if (error) throw error;
  }, []);

  const handleSignOut = useCallback(async () => {
    const { error } = await supabaseSignOut();
    if (error) throw error;
    try {
      await fetch('/api/auth/role-cookie', {
        method: 'DELETE',
        credentials: 'include'
      });
    } catch (err) {
      console.warn('Failed to clear role cookie', err);
    }
    setSession(null);
    setUser(null);
  }, []);

  const value = {
    user,
    session,
    loading,
    isAuthenticated: !!user,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
