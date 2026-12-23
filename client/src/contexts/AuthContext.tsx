import {current,demo} from "../services/demo"
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCurrentUser, login as loginRequest, register as registerRequest } from "../services/auth.service";
import { readSession, writeSession, clearSession } from "../utils/session";
import type { AuthCredentials, AuthSession, AuthUser, RegisterCredentials } from "../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: AuthCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
}
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(!demo);

  const save = useCallback((next: AuthSession) => {
    writeSession(next);
    setSession(next);
  }, []);
  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    const unauthorized = () => { logout(); setIsLoading(false); };
    window.addEventListener("yieldshare:unauthorized", unauthorized);
    async function restore() {
      const stored = readSession();
      try {
        if (stored) {
          const user = await getCurrentUser(controller.signal);
          if (!controller.signal.aborted && readSession()?.token === stored.token) save({ token: stored.token, user });
        }
      } catch {
        if (!controller.signal.aborted && readSession()?.token === stored?.token) logout();
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void restore();
    return () => {
      controller.abort();
      window.removeEventListener("yieldshare:unauthorized", unauthorized);
    };
  }, [save, logout]);

  const login = useCallback(async (credentials: AuthCredentials) => save(await loginRequest(credentials)), [save]);
  const register = useCallback(async (credentials: RegisterCredentials) => save(await registerRequest(credentials)), [save]);
  const value = useMemo(() => ({
    user: demo ? current() : session?.user ?? null, token: session?.token ?? null, isLoading, login, register, logout
  }), [session, isLoading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
