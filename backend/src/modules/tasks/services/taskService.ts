import type { Task } from "@prisma/client";
import { AppError } from "../../../common/errors/appError";
import type { CreateTaskDto, UpdateTaskDto } from "../dtos/taskDtos";
import type { TaskRepository } from "../repositories/taskRepository";

export class TaskService {
  public constructor(private readonly taskRepository: TaskRepository) {}

  public listTasks(userId: string): Promise<Task[]> {
    return this.taskRepository.findAllByUserId(userId);
  }

  public async getTask(taskId: string, userId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId, userId);
    if (task === null) {
      throw this.taskNotFoundError();
    }
    return task;
  }

  public createTask(userId: string, input: CreateTaskDto): Promise<Task> {
    return this.taskRepository.create(userId, input);
  }

  public async updateTask(taskId: string, userId: string, input: UpdateTaskDto): Promise<Task> {
    const task = await this.taskRepository.update(taskId, userId, input);
    if (task === null) {
      throw this.taskNotFoundError();
    }
    return task;
  }

  public async toggleCompletion(taskId: string, userId: string): Promise<Task> {
    const existingTask = await this.getTask(taskId, userId);
    return this.updateTask(taskId, userId, { isCompleted: !existingTask.isCompleted });
  }

  public async deleteTask(taskId: string, userId: string): Promise<void> {
    const wasDeleted = await this.taskRepository.delete(taskId, userId);
    if (!wasDeleted) {
      throw this.taskNotFoundError();
    }
  }

  private taskNotFoundError(): AppError {
    return new AppError(404, "TASK_NOT_FOUND", "Task not found");
  }
}