import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthResponse } from '@siboni7/contracts';
import { api, tokenStore } from './api/client';

type AuthUser = AuthResponse['user'];
type AuthBusiness = AuthResponse['business'];

interface AuthState {
  user: AuthUser | null;
  business: AuthBusiness | null;
  loading: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(input: {
    ownerEmail: string;
    ownerPhone?: string;
    ownerPassword: string;
    ownerDisplayName: string;
    businessName: string;
  }): Promise<void>;
  signOut(): Promise<void>;
}

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [business, setBusiness] = useState<AuthBusiness | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { access } = await tokenStore.load();
      if (!access) {
        setLoading(false);
        return;
      }
      try {
        const me = await api.get('/business/me');
        setBusiness(me.data);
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
    setBusiness(res.data.business ?? null);
  }, []);

  const signUp = useCallback<AuthState['signUp']>(async (input) => {
    const res = await api.post<AuthResponse>('/auth/register/business', input);
    await tokenStore.set(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
    setBusiness(res.data.business ?? null);
  }, []);

  const signOut = useCallback(async () => {
    await tokenStore.clear();
    setUser(null);
    setBusiness(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, business, loading, signIn, signUp, signOut }),
    [user, business, loading, signIn, signUp, signOut],
  );

  return React.createElement(AuthCtx.Provider, { value }, children);
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
