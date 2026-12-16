import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { PrismaAuthRepository } from "../repositories/prismaAuthRepository";
import { AuthService } from "../services/authService";

const authRepository = new PrismaAuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

export const authRoutes = Router();

authRoutes.post("/signup", authController.signup);
authRoutes.post("/signin", authController.signin);