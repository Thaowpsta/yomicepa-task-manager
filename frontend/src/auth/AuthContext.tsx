import { createContext, useCallback, useEffect, useMemo, useState, type PropsWithChildren, type ReactElement } from "react";
import { signin as signinRequest, signup as signupRequest } from "../api/authApi";
import { getPreferences, updatePreferences as updatePreferencesRequest } from "../api/preferencesApi";
import { AUTH_SESSION_EXPIRED_EVENT } from "../api/httpClient";
import {
  clearAuthSession,
  readAuthSession,
  readUserProfile,
  saveAuthSession,
  saveUserProfile
} from "./authStorage";
import type { AuthSession, SigninRequest, SignupRequest, UserProfile } from "../types/auth";
import type { UpdateUserPreferencesPayload, UserPreferences } from "../types/preferences";

const DEFAULT_PREFERENCES: UserPreferences = { theme: "LIGHT", language: "EN" };

export interface AuthContextValue {
  token: string | null;
  user: UserProfile | null;
  preferences: UserPreferences;
  isAuthenticated: boolean;
  signin: (input: SigninRequest) => Promise<void>;
  signup: (input: SignupRequest) => Promise<string>;
  updatePreferences: (payload: UpdateUserPreferencesPayload) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: PropsWithChildren): ReactElement => {
  const [session, setSession] = useState<AuthSession | null>(() => readAuthSession());
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);

  const logout = useCallback((): void => {
    clearAuthSession();
    setSession(null);
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, logout);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, logout);
  }, [logout]);

  useEffect(() => {
    if (!session) {
      setPreferences(DEFAULT_PREFERENCES);
      return;
    }

    let isCurrent = true;
    void getPreferences()
      .then((storedPreferences) => {
        if (isCurrent) setPreferences(storedPreferences);
      })
      .catch(() => {
        if (isCurrent) setPreferences(DEFAULT_PREFERENCES);
      });
    return () => { isCurrent = false; };
  }, [session?.token]);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme.toLowerCase();
    document.documentElement.lang = preferences.language.toLowerCase();
    document.documentElement.dir = preferences.language === "AR" ? "rtl" : "ltr";
  }, [preferences]);

  const signin = useCallback(async (input: SigninRequest): Promise<void> => {
    const response = await signinRequest(input);
    const profile = readUserProfile(input.email);
    const user: UserProfile = profile ?? {
      id: "",
      email: input.email.trim().toLowerCase(),
      fullName: input.email.split("@")[0] || "there"
    };
    const nextSession: AuthSession = { token: response.accessToken, user };
    saveAuthSession(nextSession);
    setSession(nextSession);
  }, []);

  const signup = useCallback(async (input: SignupRequest): Promise<string> => {
    const response = await signupRequest(input);
    saveUserProfile({
      id: "",
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim()
    });
    return response.message;
  }, []);

  const updatePreferences = useCallback(async (payload: UpdateUserPreferencesPayload): Promise<void> => {
    const savedPreferences = await updatePreferencesRequest(payload);
    setPreferences(savedPreferences);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    token: session?.token ?? null,
    user: session?.user ?? null,
    preferences,
    isAuthenticated: session !== null,
    signin,
    signup,
    updatePreferences,
    logout
  }), [session, preferences, signin, signup, updatePreferences, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};