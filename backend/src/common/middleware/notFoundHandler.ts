import type { RequestHandler } from "express";
import { AppError } from "../errors/appError";

export const notFoundHandler: RequestHandler = (_request, _response, next): void => {
  next(new AppError(404, "NOT_FOUND", "The requested resource was not found"));
};