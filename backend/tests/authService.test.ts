import assert from "node:assert/strict";
import { describe, it } from "node:test";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { AuthenticatedUser, SignupRequestDto } from "../src/modules/auth/dtos/authDtos";
import type { AuthRepository } from "../src/modules/auth/repositories/authRepository";
import { AuthService } from "../src/modules/auth/services/authService";
import { ENVIRONMENT } from "../src/config/env";

class MockAuthRepository implements AuthRepository {
  public user: AuthenticatedUser | null = null;
  public createdUser: AuthenticatedUser | null = null;

  public async createUser(input: SignupRequestDto, passwordHash: string): Promise<AuthenticatedUser | null> {
    if (this.user?.email === input.email.toLowerCase()) return null;
    this.createdUser = {
      id: "user-123",
      email: input.email.toLowerCase(),
      fullName: input.fullName,
      passwordHash
    };
    this.user = this.createdUser;
    return this.createdUser;
  }

  public async findByEmail(email: string): Promise<AuthenticatedUser | null> {
    return this.user?.email === email.toLowerCase() ? this.user : null;
  }
}

describe("AuthService", () => {
  it("hashes passwords and returns a uniform signup response", async () => {
    const repository = new MockAuthRepository();
    const service = new AuthService(repository);
    const input: SignupRequestDto = {
      email: "person@example.com",
      fullName: "Example Person",
      password: "StrongPass1!"
    };

    const firstResponse = await service.signup(input);
    const storedHash = repository.createdUser?.passwordHash;
    assert.ok(storedHash);
    assert.notEqual(storedHash, input.password);
    assert.equal(await bcrypt.compare(input.password, storedHash), true);

    const duplicateResponse = await service.signup(input);
    assert.deepEqual(firstResponse, duplicateResponse);
  });

  it("returns a verifiable JWT for valid credentials", async () => {
    const repository = new MockAuthRepository();
    const passwordHash = await bcrypt.hash("StrongPass1!", 10);
    repository.user = {
      id: "user-123",
      email: "person@example.com",
      fullName: "Example Person",
      passwordHash
    };
    const service = new AuthService(repository);

    const response = await service.signin({ email: "person@example.com", password: "StrongPass1!" });
    assert.ok(response);
    assert.equal(response.tokenType, "Bearer");
    const payload = jwt.verify(response.accessToken, ENVIRONMENT.JWT_SECRET);
    assert.equal(typeof payload, "object");
    assert.equal((payload as jwt.JwtPayload).sub, "user-123");
  });

  it("rejects unknown email and incorrect password without leaking account existence", async () => {
    const repository = new MockAuthRepository();
    repository.user = {
      id: "user-123",
      email: "person@example.com",
      fullName: "Example Person",
      passwordHash: await bcrypt.hash("StrongPass1!", 10)
    };
    const service = new AuthService(repository);

    assert.equal(await service.signin({ email: "person@example.com", password: "WrongPass1!" }), null);
    assert.equal(await service.signin({ email: "missing@example.com", password: "WrongPass1!" }), null);
  });
});