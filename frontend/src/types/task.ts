export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority?: TaskPriority;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  isCompleted?: boolean;
  priority?: TaskPriority;
}

interface ApiDataResponse<TData> {
  data: TData;
}

export type TaskResponse = ApiDataResponse<Task>;
export type TaskListResponse = ApiDataResponse<Task[]>;