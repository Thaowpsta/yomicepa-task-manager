import type { AuthSession, UserProfile } from "../types/auth";

export const AUTH_SESSION_KEY = "tickwise.auth.session";
const PROFILE_KEY_PREFIX = "tickwise.user.";

export const readAuthSession = (): AuthSession | null => {
  const serializedSession = window.localStorage.getItem(AUTH_SESSION_KEY);
  if (!serializedSession) return null;

  try {
    const parsedSession: unknown = JSON.parse(serializedSession);
    if (!isAuthSession(parsedSession)) {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return parsedSession;
  } catch {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
};

export const saveAuthSession = (session: AuthSession): void => {
  window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export const clearAuthSession = (): void => {
  window.localStorage.removeItem(AUTH_SESSION_KEY);
}

export const saveUserProfile = (profile: UserProfile): void => {
  window.localStorage.setItem(profileStorageKey(profile.email), JSON.stringify(profile));
}

export const readUserProfile = (email: string): UserProfile | null => {
  const serializedProfile = window.localStorage.getItem(profileStorageKey(email));
  if (!serializedProfile) return null;
  try {
    const parsedProfile: unknown = JSON.parse(serializedProfile);
    return isUserProfile(parsedProfile) ? parsedProfile : null;
  } catch {
    return null;
  }
}

const profileStorageKey = (email: string): string => `${PROFILE_KEY_PREFIX}${email.trim().toLowerCase()}`;

const isAuthSession = (value: unknown): value is AuthSession => {
  if (typeof value !== "object" || value === null) return false;
  const session = value as Partial<AuthSession>;
  return typeof session.token === "string" && isUserProfile(session.user);
};

const isUserProfile = (value: unknown): value is UserProfile => {
  if (typeof value !== "object" || value === null) return false;
  const user = value as Partial<UserProfile>;
  return typeof user.id === "string" && typeof user.email === "string" && typeof user.fullName === "string";
};