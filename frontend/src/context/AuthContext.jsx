import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { authApi } from '@/api/authApi.js';
import {
  markSessionEstablished,
  registerUnauthorizedHandler,
} from '@/api/axiosInstance.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const authSeqRef = useRef(0);
  const queryClient = useQueryClient();

  const restoreSession = useCallback(async () => {
    const seq = ++authSeqRef.current;
    setIsLoading(true);
    try {
      const data = await authApi.me();
      if (seq === authSeqRef.current) {
        setUser(data?.user ?? null);
      }
    } catch {
      if (seq === authSeqRef.current) {
        setUser(null);
      }
    } finally {
      if (seq === authSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    registerUnauthorizedHandler((info) => {
      authSeqRef.current += 1;
      setUser(null);
      setIsLoading(false);
      queryClient.clear();
      if (info?.cookieBlocked) {
        toast.error(
          'Your browser blocked cross-site session cookies. Allow third-party cookies for this site or proxy /api through Vercel.',
          { id: 'cross-site-cookie-blocked' }
        );
      }
    });
  }, [queryClient]);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    authSeqRef.current += 1;
    markSessionEstablished();
    setUser(data.user);
    setIsLoading(false);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload);
    authSeqRef.current += 1;
    markSessionEstablished();
    setUser(data.user);
    setIsLoading(false);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    authSeqRef.current += 1;
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setIsLoading(false);
      queryClient.clear();
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      setUser,
      login,
      register,
      logout,
      refreshUser: restoreSession,
    }),
    [user, isLoading, login, register, logout, restoreSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
