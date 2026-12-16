import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../../common/errors/appError";
import type { CreateTaskDto, UpdateTaskDto } from "../dtos/taskDtos";
import { TaskService } from "../services/taskService";
import { createTaskSchema, updateTaskSchema } from "../validators/taskValidators";

const getTaskId = (request: Request): string => {
  const taskId = request.params.taskId;
  if (typeof taskId !== "string") {
    throw new AppError(400, "INVALID_TASK_ID", "A single task ID is required");
  }
  return taskId;
};

export class TaskController {
  public constructor(private readonly taskService: TaskService) {}

  public listTasks = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const tasks = await this.taskService.listTasks(request.userId);
      response.status(200).json({ data: tasks });
    } catch (error: unknown) {
      next(error);
    }
  };

  public getTask = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const task = await this.taskService.getTask(getTaskId(request), request.userId);
      response.status(200).json({ data: task });
    } catch (error: unknown) {
      next(error);
    }
  };

  public createTask = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const input: CreateTaskDto = createTaskSchema.parse(request.body);
      const task = await this.taskService.createTask(request.userId, input);
      response.status(201).json({ data: task });
    } catch (error: unknown) {
      next(error);
    }
  };

  public updateTask = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      const input: UpdateTaskDto = updateTaskSchema.parse(request.body);
      const task = await this.taskService.updateTask(getTaskId(request), request.userId, input);
      response.status(200).json({ data: task });
    } catch (error: unknown) {
      next(error);
    }
  };

  public toggleCompletion = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const task = await this.taskService.toggleCompletion(getTaskId(request), request.userId);
      response.status(200).json({ data: task });
    } catch (error: unknown) {
      next(error);
    }
  };

  public deleteTask = async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    try {
      await this.taskService.deleteTask(getTaskId(request), request.userId);
      response.status(204).send();
    } catch (error: unknown) {
      next(error);
    }
  };
}