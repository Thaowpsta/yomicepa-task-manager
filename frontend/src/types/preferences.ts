export type ThemePreference = "LIGHT" | "DARK";
export type LanguagePreference = "EN" | "AR";

export interface UserPreferences {
  theme: ThemePreference;
  language: LanguagePreference;
}

export interface UpdateUserPreferencesPayload {
  theme?: ThemePreference;
  language?: LanguagePreference;
}

export interface PreferencesResponse {
  data: UserPreferences;
}
