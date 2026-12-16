import type { Task } from "@prisma/client";
import type { CreateTaskDto, UpdateTaskDto } from "../dtos/taskDtos";

export interface TaskRepository {
  findAllByUserId(userId: string): Promise<Task[]>;
  findById(taskId: string, userId: string): Promise<Task | null>;
  create(userId: string, input: CreateTaskDto): Promise<Task>;
  update(taskId: string, userId: string, input: UpdateTaskDto): Promise<Task | null>;
  delete(taskId: string, userId: string): Promise<boolean>;
}