import "dotenv/config";
import { z } from "zod";

const environmentSchema = z.object({
  DATABASE_URL: z.string().url().startsWith("mysql://"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters long"),
  JWT_EXPIRES_IN: z.string().default("1h"),
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development")
});

const environmentResult = environmentSchema.safeParse(process.env);

if (!environmentResult.success) {
  throw new Error(`Invalid environment configuration: ${environmentResult.error.message}`);
}

export const ENVIRONMENT = environmentResult.data;