import axios from "axios";
import api from "./api";
import { isAuthSession, isAuthUser } from "../utils/session";
import type { ApiErrorResponse, ApiResponse, AuthCredentials, AuthSession, AuthUser, RegisterCredentials } from "../types/auth";

export async function register(credentials: RegisterCredentials): Promise<AuthSession> {
  const response = await api.post<ApiResponse<AuthSession>>("/auth/register", credentials);
  if (!isAuthSession(response.data.data)) throw new Error("Invalid session response");
  return response.data.data;
}
export async function login(credentials: AuthCredentials): Promise<AuthSession> {
  const response = await api.post<ApiResponse<AuthSession>>("/auth/login", credentials);
  if (!isAuthSession(response.data.data)) throw new Error("Invalid session response");
  return response.data.data;
}
export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  const response = await api.get<ApiResponse<AuthUser>>("/auth/me", { signal });
  if (!isAuthUser(response.data.data)) throw new Error("Invalid user response");
  return response.data.data;
}
export function getAuthErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.code === "ECONNABORTED") return "The server took too long to respond. Please retry.";
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) return message;
    if (!error.response) return "Unable to reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
