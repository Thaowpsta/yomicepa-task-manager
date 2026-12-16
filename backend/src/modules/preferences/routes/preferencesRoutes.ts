import { Router } from "express";
import { requireAuth } from "../../../common/middleware/requireAuth";
import { PreferencesController } from "../controllers/preferencesController";
import { PrismaPreferencesRepository } from "../repositories/prismaPreferencesRepository";
import { PreferencesService } from "../services/preferencesService";

const preferencesRepository = new PrismaPreferencesRepository();
const preferencesService = new PreferencesService(preferencesRepository);
const preferencesController = new PreferencesController(preferencesService);

export const preferencesRoutes = Router();

preferencesRoutes.use(requireAuth);
preferencesRoutes.get("/", preferencesController.getPreferences);
preferencesRoutes.patch("/", preferencesController.updatePreferences);
