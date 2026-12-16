import type {
  CreateTaskPayload,
  Task,
  TaskListResponse,
  TaskResponse,
  UpdateTaskPayload
} from "../types/task";
import { httpClient } from "./httpClient";

export const listTasks = async (): Promise<Task[]> => {
  const response = await httpClient.get<TaskListResponse>("/tasks");
  return response.data.data;
};

export const createTask = async (payload: CreateTaskPayload): Promise<Task> => {
  const response = await httpClient.post<TaskResponse>("/tasks", payload);
  return response.data.data;
};

export const updateTask = async (taskId: string, payload: UpdateTaskPayload): Promise<Task> => {
  const response = await httpClient.patch<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}`, payload);
  return response.data.data;
};

export const toggleTaskCompletion = async (taskId: string): Promise<Task> => {
  const response = await httpClient.patch<TaskResponse>(
    `/tasks/${encodeURIComponent(taskId)}/completion`
  );
  return response.data.data;
};

export const deleteTask = async (taskId: string): Promise<void> => {
  await httpClient.delete(`/tasks/${encodeURIComponent(taskId)}`);
};