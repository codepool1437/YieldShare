import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import validateRequest from "../middlewares/validateRequest.js";
import { createExchangeSchema, decideExchangeSchema, exchangeIdSchema, availabilityIdSchema, exchangeListSchema } from "../validators/exchange.schemas.js";
import { create, list, decide, availability, summary } from "../controllers/exchange.controller.js";

const router = Router();
router.get("/availability/:equipmentId", validateRequest(availabilityIdSchema, "params"), availability);
router.use(authenticate);
router.get("/summary", summary);
router.get("/", validateRequest(exchangeListSchema, "query"), list);
router.post("/", validateRequest(createExchangeSchema), create);
router.patch("/:id/status", validateRequest(exchangeIdSchema, "params"), validateRequest(decideExchangeSchema), decide);
export default router;
