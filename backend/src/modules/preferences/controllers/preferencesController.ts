import type { NextFunction, Request, Response } from "express";
import type { UpdateUserPreferencesDto } from "../dtos/preferenceDtos";
import { PreferencesService } from "../services/preferencesService";
import { updatePreferencesSchema } from "../validators/preferencesValidators";

export class PreferencesController {
  public constructor(private readonly preferencesService: PreferencesService) {}

  public getPreferences = async (_request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const preferences = await this.preferencesService.getPreferences(_request.userId);
      response.status(200).json({ data: preferences });
    } catch (error: unknown) {
      next(error);
    }
  };

  public updatePreferences = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const input: UpdateUserPreferencesDto = updatePreferencesSchema.parse(request.body);
      const preferences = await this.preferencesService.updatePreferences(request.userId, input);
      response.status(200).json({ data: preferences });
    } catch (error: unknown) {
      next(error);
    }
  };
}
