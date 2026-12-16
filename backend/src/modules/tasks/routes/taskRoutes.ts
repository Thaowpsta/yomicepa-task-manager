import { Router } from "express";
import { requireAuth } from "../../../common/middleware/requireAuth";
import { TaskController } from "../controllers/taskController";
import { PrismaTaskRepository } from "../repositories/prismaTaskRepository";
import { TaskService } from "../services/taskService";

const taskRepository = new PrismaTaskRepository();
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

export const taskRoutes = Router();

taskRoutes.use(requireAuth);
taskRoutes.get("/", taskController.listTasks);
taskRoutes.post("/", taskController.createTask);
taskRoutes.get("/:taskId", taskController.getTask);
taskRoutes.patch("/:taskId/completion", taskController.toggleCompletion);
taskRoutes.patch("/:taskId", taskController.updateTask);
taskRoutes.delete("/:taskId", taskController.deleteTask);