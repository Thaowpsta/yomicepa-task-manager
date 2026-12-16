import type { AuthenticatedUser, SignupRequestDto } from "../dtos/authDtos";

export interface AuthRepository {
  createUser(input: SignupRequestDto, passwordHash: string): Promise<AuthenticatedUser | null>;
  findByEmail(email: string): Promise<AuthenticatedUser | null>;
}