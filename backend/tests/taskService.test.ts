import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TaskPriority, type Task } from "@prisma/client";
import { AppError } from "../src/common/errors/appError";
import type { CreateTaskDto, UpdateTaskDto } from "../src/modules/tasks/dtos/taskDtos";
import type { TaskRepository } from "../src/modules/tasks/repositories/taskRepository";
import { TaskService } from "../src/modules/tasks/services/taskService";

const USER_ID = "user-123";
const TASK_ID = "task-123";

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: TASK_ID,
  userId: USER_ID,
  title: "Write tests",
  description: "Cover the task service",
  priority: TaskPriority.MEDIUM,
  isCompleted: false,
  createdAt: new Date("2026-01-01T10:00:00.000Z"),
  updatedAt: new Date("2026-01-01T10:00:00.000Z"),
  ...overrides
});

class MockTaskRepository implements TaskRepository {
  public tasks: Task[] = [makeTask()];
  public lastUserId: string | null = null;
  public lastCreateInput: CreateTaskDto | null = null;
  public lastUpdateInput: UpdateTaskDto | null = null;

  public async findAllByUserId(userId: string): Promise<Task[]> {
    this.lastUserId = userId;
    return this.tasks.filter((task) => task.userId === userId);
  }

  public async findById(taskId: string, userId: string): Promise<Task | null> {
    this.lastUserId = userId;
    return this.tasks.find((task) => task.id === taskId && task.userId === userId) ?? null;
  }

  public async create(userId: string, input: CreateTaskDto): Promise<Task> {
    this.lastUserId = userId;
    this.lastCreateInput = input;
    const task = makeTask({ id: "created-task", userId, ...input });
    this.tasks.push(task);
    return task;
  }

  public async update(taskId: string, userId: string, input: UpdateTaskDto): Promise<Task | null> {
    this.lastUserId = userId;
    this.lastUpdateInput = input;
    const taskIndex = this.tasks.findIndex((task) => task.id === taskId && task.userId === userId);
    if (taskIndex === -1) return null;
    const updatedTask = { ...this.tasks[taskIndex], ...input };
    this.tasks[taskIndex] = updatedTask;
    return updatedTask;
  }

  public async delete(taskId: string, userId: string): Promise<boolean> {
    this.lastUserId = userId;
    const initialCount = this.tasks.length;
    this.tasks = this.tasks.filter((task) => task.id !== taskId || task.userId !== userId);
    return this.tasks.length < initialCount;
  }
}

const expectTaskNotFound = async (operation: Promise<unknown>): Promise<void> => {
  await assert.rejects(operation, (error: unknown) =>
    error instanceof AppError && error.statusCode === 404 && error.code === "TASK_NOT_FOUND"
  );
};

describe("TaskService", () => {
  it("lists only tasks for the requested user", async () => {
    const repository = new MockTaskRepository();
    repository.tasks.push(makeTask({ id: "another-user-task", userId: "user-456" }));

    const tasks = await new TaskService(repository).listTasks(USER_ID);

    assert.deepEqual(tasks.map((task) => task.id), [TASK_ID]);
    assert.equal(repository.lastUserId, USER_ID);
  });

  it("creates a task for the requested user", async () => {
    const repository = new MockTaskRepository();
    const input: CreateTaskDto = { title: "New task", description: "Details" };

    const task = await new TaskService(repository).createTask(USER_ID, input);

    assert.equal(task.userId, USER_ID);
    assert.equal(task.title, input.title);
    assert.deepEqual(repository.lastCreateInput, input);
  });

  it("fetches a task only when it belongs to the requested user", async () => {
    const repository = new MockTaskRepository();

    const task = await new TaskService(repository).getTask(TASK_ID, USER_ID);

    assert.equal(task.id, TASK_ID);
    assert.equal(repository.lastUserId, USER_ID);
    await expectTaskNotFound(new TaskService(repository).getTask(TASK_ID, "other-user"));
  });

  it("returns 404 when updating a missing or non-owned task", async () => {
    const repository = new MockTaskRepository();
    const service = new TaskService(repository);

    await expectTaskNotFound(service.updateTask("missing", USER_ID, { title: "Updated" }));
    await expectTaskNotFound(service.updateTask(TASK_ID, "other-user", { title: "Updated" }));
  });

  it("updates task fields and toggles completion", async () => {
    const repository = new MockTaskRepository();
    const service = new TaskService(repository);
    const updatedTask = await service.updateTask(TASK_ID, USER_ID, { title: "Updated title" });

    assert.equal(updatedTask.title, "Updated title");
    const completedTask = await service.toggleCompletion(TASK_ID, USER_ID);
    assert.equal(completedTask.isCompleted, true);
    assert.deepEqual(repository.lastUpdateInput, { isCompleted: true });

    const incompleteTask = await service.toggleCompletion(TASK_ID, USER_ID);
    assert.equal(incompleteTask.isCompleted, false);
  });

  it("returns 404 when toggling a missing or non-owned task", async () => {
    const repository = new MockTaskRepository();
    const service = new TaskService(repository);

    await expectTaskNotFound(service.toggleCompletion("missing", USER_ID));
    await expectTaskNotFound(service.toggleCompletion(TASK_ID, "other-user"));
  });

  it("deletes an owned task and returns 404 for a missing or non-owned task", async () => {
    const repository = new MockTaskRepository();
    const service = new TaskService(repository);

    await service.deleteTask(TASK_ID, USER_ID);
    assert.equal(repository.tasks.length, 0);
    await expectTaskNotFound(service.deleteTask(TASK_ID, USER_ID));

    repository.tasks = [makeTask()];
    await expectTaskNotFound(service.deleteTask(TASK_ID, "other-user"));
    assert.equal(repository.tasks.length, 1);
  });
});