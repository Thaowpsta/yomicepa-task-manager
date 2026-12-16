import type { NextFunction, Request, Response } from "express";
import type { SigninRequestDto, SignupRequestDto } from "../dtos/authDtos";
import { AuthService } from "../services/authService";
import { signinSchema, signupSchema } from "../validators/authValidators";

export class AuthController {
  public constructor(private readonly authService: AuthService) {}

  public signup = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const input: SignupRequestDto = signupSchema.parse(request.body);
      const result = await this.authService.signup(input);
      response.status(202).json(result);
    } catch (error: unknown) {
      next(error);
    }
  };

  public signin = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const input: SigninRequestDto = signinSchema.parse(request.body);
      const result = await this.authService.signin(input);
      if (result === null) {
        response.status(401).json({
          error: {
            code: "INVALID_CREDENTIALS",
            message: "Invalid email or password"
          }
        });
        return;
      }
      response.status(200).json(result);
    } catch (error: unknown) {
      next(error);
    }
  };
}