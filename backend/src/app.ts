import express, { type Express } from "express";
import cors from "cors";
import { errorHandler } from "./common/middleware/errorHandler";
import { notFoundHandler } from "./common/middleware/notFoundHandler";
import { authRoutes } from "./modules/auth/routes/authRoutes";
import { taskRoutes } from "./modules/tasks/routes/taskRoutes";
import { preferencesRoutes } from "./modules/preferences/routes/preferencesRoutes";

export const createApp = (): Express => {
  const app = express();

  app.disable("x-powered-by");

  app.use(
    cors({
      origin: "http://localhost:5173",
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use("/auth", authRoutes);
  app.use("/tasks", taskRoutes);
  app.use("/users/me/preferences", preferencesRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

