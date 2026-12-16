import type { LanguagePreference, ThemePreference } from "@prisma/client";

export interface UserPreferencesDto {
  theme: ThemePreference;
  language: LanguagePreference;
}

export interface UpdateUserPreferencesDto {
  theme?: ThemePreference;
  language?: LanguagePreference;
}
