import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthResponse } from '@siboni7/contracts';
import { api, tokenStore } from './api/client';

type AuthUser = AuthResponse['user'];

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(input: { email: string; password: string; displayName: string; phone?: string }): Promise<void>;
  signOut(): Promise<void>;
}

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { access } = await tokenStore.load();
      if (!access) {
        setLoading(false);
        return;
      }
      try {
        // No /me yet — we trust JWT presence; dashboard call will verify.
        await api.get('/user/me/dashboard');
        // We don't decode JWT here for simplicity; user info is reset on sign-in.
      } catch {
        await tokenStore.clear();
      }
      setLoading(false);
    })();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    await tokenStore.set(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
  }, []);

  const signUp = useCallback<AuthState['signUp']>(async (input) => {
    const res = await api.post<AuthResponse>('/auth/register/customer', input);
    await tokenStore.set(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
  }, []);

  const signOut = useCallback(async () => {
    await tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, loading, signIn, signUp, signOut }),
    [user, loading, signIn, signUp, signOut],
  );

  return React.createElement(AuthCtx.Provider, { value }, children);
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
