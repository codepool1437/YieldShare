import type { AuthSession, AuthUser } from "../types/auth";
export const SESSION_STORAGE_KEY = "yieldshare.session";
let memorySession: AuthSession | null = null;

export function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;
  return ["id", "name", "email", "location"].every(key => typeof (value as Record<string, unknown>)[key] === "string");
}
export function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Record<string, unknown>;
  return typeof session.token === "string" && session.token.length > 0 && isAuthUser(session.user);
}
export function readSession(): AuthSession | null {
  if (memorySession) return memorySession;
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isAuthSession(parsed)) { memorySession = parsed; return parsed; }
    clearSession();
  } catch { clearSession(); }
  return null;
}
export function writeSession(session: AuthSession) {
  memorySession = session;
  try { sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session)); }
  catch { /* Session remains available in memory if browser storage is blocked. */ }
}
export function clearSession() {
  memorySession = null;
  try { sessionStorage.removeItem(SESSION_STORAGE_KEY); } catch { /* Storage is unavailable. */ }
}
