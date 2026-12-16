import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { AUTH_SESSION_KEY, clearAuthSession } from "../auth/authStorage";
import type { ApiErrorResponse } from "../types/auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
export const AUTH_SESSION_EXPIRED_EVENT = "tickwise:auth-session-expired";

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000
});

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const isAuthSubmission = config.url?.startsWith("/auth/") ?? false;
  if (!isAuthSubmission) {
    const serializedSession = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (serializedSession) {
      try {
        const session: unknown = JSON.parse(serializedSession);
        if (typeof session === "object" && session !== null && "token" in session && typeof session.token === "string") {
          config.headers.Authorization = `Bearer ${session.token}`;
        }
      } catch {
        clearAuthSession();
      }
    }
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const hasBearerToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && hasBearerToken) {
      clearAuthSession();
      window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
      if (window.location.pathname !== "/signin") {
        window.location.replace("/signin");
      }
    }
    return Promise.reject(error);
  }
);