import type { TaskPriority } from "@prisma/client";

export interface CreateTaskDto {
  title: string;
  description?: string;
  priority?: TaskPriority;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string | null;
  isCompleted?: boolean;
  priority?: TaskPriority;
}

export interface ToggleTaskCompletionDto {
  isCompleted: boolean;
}