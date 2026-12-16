import type { Task } from "@prisma/client";
import { prismaClient } from "../../../config/prismaClient";
import type { CreateTaskDto, UpdateTaskDto } from "../dtos/taskDtos";
import type { TaskRepository } from "./taskRepository";

export class PrismaTaskRepository implements TaskRepository {
  public findAllByUserId(userId: string): Promise<Task[]> {
    return prismaClient.task.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  }

  public findById(taskId: string, userId: string): Promise<Task | null> {
    return prismaClient.task.findFirst({ where: { id: taskId, userId } });
  }

  public create(userId: string, input: CreateTaskDto): Promise<Task> {
    return prismaClient.task.create({
      data: {
        userId,
        title: input.title,
        priority: input.priority,
        ...(input.description === undefined ? {} : { description: input.description })
      }
    });
  }

  public async update(
    taskId: string,
    userId: string,
    input: UpdateTaskDto
  ): Promise<Task | null> {
    const updateResult = await prismaClient.task.updateMany({
      where: { id: taskId, userId },
      data: input
    });

    if (updateResult.count === 0) {
      return null;
    }

    return this.findById(taskId, userId);
  }

  public async delete(taskId: string, userId: string): Promise<boolean> {
    const deleteResult = await prismaClient.task.deleteMany({
      where: { id: taskId, userId }
    });
    return deleteResult.count > 0;
  }
}