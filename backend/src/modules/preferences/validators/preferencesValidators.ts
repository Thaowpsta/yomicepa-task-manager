import { LanguagePreference, ThemePreference } from "@prisma/client";
import { z } from "zod";

export const updatePreferencesSchema = z
  .object({
    theme: z.nativeEnum(ThemePreference).optional(),
    language: z.nativeEnum(LanguagePreference).optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one preference must be provided"
  });
