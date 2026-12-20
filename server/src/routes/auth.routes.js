import { Router } from "express";
import { login, register } from "../controllers/auth.controller.js";
import validateRequest from "../middlewares/validateRequest.js";
import { loginSchema, registerSchema } from "../validators/auth.schemas.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getMe } from "../controllers/auth.controller.js";

const authRouter = Router();

authRouter.post("/register", validateRequest(registerSchema), register);
authRouter.post("/login", validateRequest(loginSchema), login);
authRouter.get("/me", authenticate, getMe);

export default authRouter;
