import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { ENVIRONMENT } from "../../config/env";
import { AppError } from "../errors/appError";

const unauthorizedError = (): AppError =>
  new AppError(401, "UNAUTHORIZED", "A valid bearer token is required");

const getUserId = (token: string): string => {
  try {
    const payload = jwt.verify(token, ENVIRONMENT.JWT_SECRET);
    if (typeof payload !== "object" || typeof (payload as JwtPayload).sub !== "string") {
      throw unauthorizedError();
    }
    return (payload as JwtPayload).sub as string;
  } catch {
    throw unauthorizedError();
  }
};

export const requireAuth: RequestHandler = (request, _response, next): void => {
  const authorizationHeader = request.header("authorization");
  const bearerMatch = authorizationHeader?.match(/^Bearer\s+([^\s]+)$/i);

  if (!bearerMatch) {
    next(unauthorizedError());
    return;
  }

  try {
    request.userId = getUserId(bearerMatch[1]);
    next();
  } catch (error: unknown) {
    next(error);
  }
};