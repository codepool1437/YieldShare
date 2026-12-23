import {adapter,demo} from "./demo"
import axios from "axios";
import { clearSession, readSession, SESSION_STORAGE_KEY } from "../utils/session";

export { SESSION_STORAGE_KEY };
const api = axios.create({
  ...(demo ? {adapter} : {}),
  baseURL: (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, ""),
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

function isPublicAuthPath(url: string | undefined) {
  return url === "/auth/login" || url === "/auth/register";
}
api.interceptors.request.use(config => {
  if (demo) return config;
  const token = readSession()?.token;
  if (token && !isPublicAuthPath(config.url) && config.url?.startsWith("/") && !config.url.startsWith("//")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
api.interceptors.response.use(response => response, (error: unknown) => {
  if (!demo && axios.isAxiosError(error) && error.response?.status === 401 && !isPublicAuthPath(error.config?.url)) {
    const current = readSession();
    const sent = error.config?.headers?.Authorization;
    if (current && sent === `Bearer ${current.token}`) {
      clearSession();
      window.dispatchEvent(new Event("yieldshare:unauthorized"));
    }
  }
  return Promise.reject(error);
});
export default api;
