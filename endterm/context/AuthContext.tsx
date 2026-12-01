"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  authErrorMessage,
  logIn,
  logInWithGoogle,
  logOut,
  signUp,
  subscribeToAuth,
  type User,
} from "@/services/authService";

interface AuthContextValue {
  user: User | null;
  /** True until Firebase restores the saved session. */
  loading: boolean;
  error: string | null;
  signup: (email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () =>
      subscribeToAuth(
        (next) => {
          setUser(next);
          setLoading(false);
        },
        (message) => {
          setError(message);
          setLoading(false);
        },
      ),
    [],
  );

  const run = useCallback(async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
      return true;
    } catch (e) {
      setError(authErrorMessage(e));
      return false;
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      signup: (email, password) => run(() => signUp(email, password)),
      login: (email, password) => run(() => logIn(email, password)),
      loginWithGoogle: () => run(logInWithGoogle),
      logout: () => run(logOut),
      clearError,
    }),
    [user, loading, error, run, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}
