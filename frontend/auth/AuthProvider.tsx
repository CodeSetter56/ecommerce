"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, authApi, userApi } from "@/api/client";
import type { LoginRequest, RegisterRequest, UserOut } from "@/api/types";

interface AuthContextValue {
  /** Current user, or null when logged out. */
  user: UserOut | null;
  /** True while the initial session restore (GET /users/me) is in flight. */
  loading: boolean;
  login: (body: LoginRequest) => Promise<void>;
  register: (body: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<UserOut | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .me()
      .then(setUser)
      .catch((err: unknown) => {
        // 401 means no valid session — that is the logged-out state, not an error.
        if (!(err instanceof ApiError && err.status === 401)) console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  const clearPrivateQueries = useCallback(() => {
    queryClient.removeQueries({ queryKey: ["orders"] });
    queryClient.removeQueries({ queryKey: ["users"] });
  }, [queryClient]);

  const login = useCallback(async (body: LoginRequest) => {
    const nextUser = await authApi.login(body);
    clearPrivateQueries();
    setUser(nextUser);
  }, [clearPrivateQueries]);

  const register = useCallback(async (body: RegisterRequest) => {
    const nextUser = await authApi.register(body);
    clearPrivateQueries();
    setUser(nextUser);
  }, [clearPrivateQueries]);

  const logout = useCallback(async () => {
    await authApi.logout();
    clearPrivateQueries();
    setUser(null);
  }, [clearPrivateQueries]);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx === null) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
