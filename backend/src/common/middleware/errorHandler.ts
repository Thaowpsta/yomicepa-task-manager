import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../errors/appError";

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

const PRISMA_ERROR_RESPONSES: Record<string, { statusCode: number; code: string; message: string }> = {
  P2002: {
    statusCode: 409,
    code: "RESOURCE_CONFLICT",
    message: "A record with these details already exists"
  },
  P2003: {
    statusCode: 409,
    code: "RELATION_CONFLICT",
    message: "The request conflicts with an existing record"
  },
  P2025: {
    statusCode: 404,
    code: "RECORD_NOT_FOUND",
    message: "The requested record was not found"
  }
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next): void => {
  if (error instanceof AppError) {
    const body: ErrorResponse = {
      error: {
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details })
      }
    };
    response.status(error.statusCode).json(body);
    return;
  }

  if (error instanceof ZodError) {
    const body: ErrorResponse = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      }
    };
    response.status(400).json(body);
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const mappedError = PRISMA_ERROR_RESPONSES[error.code];
    if (mappedError) {
      const body: ErrorResponse = {
        error: {
          code: mappedError.code,
          message: mappedError.message
        }
      };
      response.status(mappedError.statusCode).json(body);
      return;
    }

    console.error("Unhandled Prisma request error", error);
    response.status(500).json({
      error: {
        code: "DATABASE_ERROR",
        message: "A database error occurred"
      }
    } satisfies ErrorResponse);
    return;
  }

  console.error("Unhandled request error", error);
  const body: ErrorResponse = {
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred"
    }
  };
  response.status(500).json(body);
};