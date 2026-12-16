import { Prisma, type User } from "@prisma/client";
import { prismaClient } from "../../../config/prismaClient";
import type { AuthenticatedUser, SignupRequestDto } from "../dtos/authDtos";
import type { AuthRepository } from "./authRepository";

const toAuthenticatedUser = (user: User): AuthenticatedUser => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  passwordHash: user.passwordHash
});

export class PrismaAuthRepository implements AuthRepository {
  public async createUser(
    input: SignupRequestDto,
    passwordHash: string
  ): Promise<AuthenticatedUser | null> {
    try {
      const user = await prismaClient.user.create({
        data: {
          email: input.email.toLowerCase(),
          fullName: input.fullName,
          passwordHash
        }
      });
      return toAuthenticatedUser(user);
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return null;
      }
      throw error;
    }
  }

  public async findByEmail(email: string): Promise<AuthenticatedUser | null> {
    const user = await prismaClient.user.findUnique({
      where: { email: email.toLowerCase() }
    });
    return user === null ? null : toAuthenticatedUser(user);
  }
}