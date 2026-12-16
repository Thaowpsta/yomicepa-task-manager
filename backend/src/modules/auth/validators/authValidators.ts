import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().trim().email().max(320),
  fullName: z.string().trim().min(1).max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Za-z]/, "Password must contain at least one letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9\s]/, "Password must contain at least one special character")
});

export const signinSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1)
});