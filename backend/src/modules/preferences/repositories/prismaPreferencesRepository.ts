import type { LanguagePreference, ThemePreference } from "@prisma/client";
import { prismaClient } from "../../../config/prismaClient";
import type { PreferencesRepository } from "./preferencesRepository";

export class PrismaPreferencesRepository implements PreferencesRepository {
  public async findByUserId(userId: string): Promise<{ theme: ThemePreference; language: LanguagePreference } | null> {
    const user = await prismaClient.user.findUnique({
      where: { id: userId },
      select: { theme: true, language: true }
    });
    return user;
  }

  public async updateByUserId(
    userId: string,
    preferences: { theme?: ThemePreference; language?: LanguagePreference }
  ): Promise<{ theme: ThemePreference; language: LanguagePreference } | null> {
    const updateResult = await prismaClient.user.updateMany({
      where: { id: userId },
      data: preferences
    });
    if (updateResult.count === 0) return null;
    return this.findByUserId(userId);
  }
}
