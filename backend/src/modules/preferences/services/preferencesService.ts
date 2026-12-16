import { AppError } from "../../../common/errors/appError";
import type { UpdateUserPreferencesDto, UserPreferencesDto } from "../dtos/preferenceDtos";
import type { PreferencesRepository } from "../repositories/preferencesRepository";

export class PreferencesService {
  public constructor(private readonly preferencesRepository: PreferencesRepository) {}

  public async getPreferences(userId: string): Promise<UserPreferencesDto> {
    const preferences = await this.preferencesRepository.findByUserId(userId);
    if (preferences === null) throw this.userNotFoundError();
    return preferences;
  }

  public async updatePreferences(userId: string, input: UpdateUserPreferencesDto): Promise<UserPreferencesDto> {
    const preferences = await this.preferencesRepository.updateByUserId(userId, input);
    if (preferences === null) throw this.userNotFoundError();
    return preferences;
  }

  private userNotFoundError(): AppError {
    return new AppError(404, "USER_NOT_FOUND", "User not found");
  }
}
