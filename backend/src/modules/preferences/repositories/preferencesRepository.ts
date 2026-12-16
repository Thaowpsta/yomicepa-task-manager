import type { LanguagePreference, ThemePreference } from "@prisma/client";

export interface PreferencesRepository {
  findByUserId(userId: string): Promise<{ theme: ThemePreference; language: LanguagePreference } | null>;
  updateByUserId(
    userId: string,
    preferences: { theme?: ThemePreference; language?: LanguagePreference }
  ): Promise<{ theme: ThemePreference; language: LanguagePreference } | null>;
}
