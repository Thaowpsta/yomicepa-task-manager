import { TaskPriority } from "@prisma/client";
import { z } from "zod";

const titleSchema = z.string().trim().min(1).max(255);
const descriptionSchema = z.string().max(10000);

export const createTaskSchema = z.object({
  title: titleSchema,
  description: descriptionSchema.optional(),
  priority: z.nativeEnum(TaskPriority).optional()
});

export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.nullable().optional(),
    isCompleted: z.boolean().optional(),
    priority: z.nativeEnum(TaskPriority).optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one task field must be provided"
  });