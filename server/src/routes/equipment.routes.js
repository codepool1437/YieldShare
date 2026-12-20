import { Router } from "express";
import {
    deleteEquipment,
    getEquipmentById,
    getMarketplace,
    getMyEquipment,
    patchEquipment,
    postEquipment
} from "../controllers/equipment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import validateRequest from "../middlewares/validateRequest.js";
import {
    createEquipmentSchema,
    equipmentIdSchema,
    marketplaceQuerySchema,
    updateEquipmentSchema
} from "../validators/equipment.schemas.js";

const equipmentRouter = Router();

equipmentRouter.get("/", validateRequest(marketplaceQuerySchema, "query"), getMarketplace);
equipmentRouter.get(
    "/mine",
    authenticate,
    validateRequest(marketplaceQuerySchema.pick({ page: true, pageSize: true }), "query"),
    getMyEquipment
);
equipmentRouter.get("/:id", validateRequest(equipmentIdSchema, "params"), getEquipmentById);
equipmentRouter.post(
    "/",
    authenticate,
    validateRequest(createEquipmentSchema),
    postEquipment
);
equipmentRouter.patch(
    "/:id",
    authenticate,
    validateRequest(equipmentIdSchema, "params"),
    validateRequest(updateEquipmentSchema),
    patchEquipment
);
equipmentRouter.delete(
    "/:id",
    authenticate,
    validateRequest(equipmentIdSchema, "params"),
    deleteEquipment
);

export default equipmentRouter;
