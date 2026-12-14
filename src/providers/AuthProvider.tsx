"use client";
import { createContext, useContext, useMemo } from "react";

type AuthContextValue = {
  userId: string | undefined;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  userId,
  children,
}: {
  userId: string | undefined;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ userId }), [userId]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}