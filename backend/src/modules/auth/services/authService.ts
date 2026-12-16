import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { ENVIRONMENT } from "../../../config/env";
import type {
  SigninRequestDto,
  SigninResponseDto,
  SignupRequestDto,
  SignupResponseDto
} from "../dtos/authDtos";
import type { AuthRepository } from "../repositories/authRepository";

const BCRYPT_COST = 12;

export class AuthService {
  private readonly dummyPasswordHash: Promise<string> = bcrypt.hash(
    "tickwise-auth-timing-placeholder",
    BCRYPT_COST
  );

  public constructor(private readonly authRepository: AuthRepository) {}

  public async signup(input: SignupRequestDto): Promise<SignupResponseDto> {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
    await this.authRepository.createUser(input, passwordHash);

    // Keep the duplicate and new-account responses indistinguishable to limit email enumeration.
    return { message: "If this email can be registered, the account is ready to use." };
  }

  public async signin(input: SigninRequestDto): Promise<SigninResponseDto | null> {
    const user = await this.authRepository.findByEmail(input.email);
    const passwordHash = user?.passwordHash ?? (await this.dummyPasswordHash);
    const passwordMatches = await bcrypt.compare(input.password, passwordHash);

    if (!user || !passwordMatches) {
      return null;
    }

    return {
      accessToken: jwt.sign(
        { sub: user.id, email: user.email },
        ENVIRONMENT.JWT_SECRET,
        { expiresIn: ENVIRONMENT.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
      ),
      tokenType: "Bearer",
      expiresIn: ENVIRONMENT.JWT_EXPIRES_IN
    };
  }
}