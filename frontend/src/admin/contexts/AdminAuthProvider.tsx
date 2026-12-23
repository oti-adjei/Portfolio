import { useMemo, useState, type ReactNode } from "react";
import { loginAdmin } from "../services/adminApi";
import { isMockMode } from "../../shared/config/runtime";
import { AdminAuthContext, type AdminAuthContextType, type AuthUser } from "./AdminAuthContext";

const TOKEN_STORAGE_KEY = "admin_jwt_token";
const USER_STORAGE_KEY = "admin_jwt_user";
const MOCK_TOKEN_SIGNATURE = "mocksig";

function parseJwtPayload(token: string): { sub?: string; exp?: number } | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as { sub?: string; exp?: number };
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = parseJwtPayload(token);
  if (!payload?.exp) return true;
  return payload.exp <= Math.floor(Date.now() / 1000);
}

function createMockToken(email: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: email, iat: now, exp: now + 60 * 60 * 24 };
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return `mock.${encodedPayload}.${MOCK_TOKEN_SIGNATURE}`;
}

/**
 * Reads the stored session synchronously, so the first render already knows
 * whether the user is signed in. localStorage is synchronous; there was never
 * anything to wait for, and doing it in an effect cost an extra render.
 */
function readStoredSession(): { token: string | null; user: AuthUser | null } {
  const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);

  if (!storedToken || isTokenExpired(storedToken)) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return { token: null, user: null };
  }

  if (storedUser) {
    return { token: storedToken, user: JSON.parse(storedUser) as AuthUser };
  }

  const email = parseJwtPayload(storedToken)?.sub;
  if (!email) return { token: storedToken, user: null };

  const user = { email };
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return { token: storedToken, user };
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session] = useState(readStoredSession);
  const [token, setToken] = useState<string | null>(session.token);
  const [user, setUser] = useState<AuthUser | null>(session.user);

  const login = async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      throw new Error("Email and password are required");
    }

    const nextToken = isMockMode()
      ? createMockToken(email.trim())
      : (await loginAdmin(email, password)).token;

    const payload = parseJwtPayload(nextToken);

    if (!payload?.sub) {
      throw new Error("Invalid token payload");
    }

    const nextUser = { email: payload.sub };

    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo<AdminAuthContextType>(
    () => ({
      token,
      user,
      isAuthenticated: !!token,
      // The session is read synchronously on first render, so there is no
      // loading phase. Kept in the shape because ProtectedRoute reads it.
      isLoading: false,
      login,
      logout,
    }),
    [token, user]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
