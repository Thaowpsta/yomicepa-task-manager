import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../src/common/errors/appError";
import type { UpdateUserPreferencesDto, UserPreferencesDto } from "../src/modules/preferences/dtos/preferenceDtos";
import type { PreferencesRepository } from "../src/modules/preferences/repositories/preferencesRepository";
import { PreferencesService } from "../src/modules/preferences/services/preferencesService";

class MockPreferencesRepository implements PreferencesRepository {
  public preferences: UserPreferencesDto | null = { theme: "LIGHT", language: "EN" };

  public async findByUserId(): Promise<UserPreferencesDto | null> {
    return this.preferences;
  }

  public async updateByUserId(
    _userId: string,
    changes: UpdateUserPreferencesDto
  ): Promise<UserPreferencesDto | null> {
    if (this.preferences === null) return null;
    this.preferences = { ...this.preferences, ...changes };
    return this.preferences;
  }
}

describe("PreferencesService", () => {
  it("reads and updates preferences for the authenticated user", async () => {
    const service = new PreferencesService(new MockPreferencesRepository());

    assert.deepEqual(await service.getPreferences("user-123"), { theme: "LIGHT", language: "EN" });
    assert.deepEqual(await service.updatePreferences("user-123", { theme: "DARK", language: "AR" }), {
      theme: "DARK",
      language: "AR"
    });
  });

  it("returns a typed 404 if the user does not exist", async () => {
    const repository = new MockPreferencesRepository();
    repository.preferences = null;
    const service = new PreferencesService(repository);

    await assert.rejects(service.getPreferences("missing-user"), (error: unknown) =>
      error instanceof AppError && error.statusCode === 404 && error.code === "USER_NOT_FOUND"
    );
    await assert.rejects(service.updatePreferences("missing-user", { language: "AR" }), (error: unknown) =>
      error instanceof AppError && error.statusCode === 404 && error.code === "USER_NOT_FOUND"
    );
  });
});
