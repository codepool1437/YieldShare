import {
    createEquipment,
    deactivateEquipment,
    getEquipment,
    listEquipment,
    listMyEquipment,
    updateEquipment
} from "../services/equipment.service.js";

export const getMarketplace = async (req, res, next) => {
    try {
        const result = await listEquipment(req.validatedQuery);
        res.status(200).json({
            success: true,
            message: "Equipment retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getMyEquipment = async (req, res, next) => {
    try {
        const result = await listMyEquipment(req.userId, req.validatedQuery);
        res.status(200).json({
            success: true,
            message: "Your equipment retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getEquipmentById = async (req, res, next) => {
    try {
        const equipment = await getEquipment(req.validatedParams.id);
        res.status(200).json({
            success: true,
            message: "Equipment retrieved successfully",
            data: equipment
        });
    } catch (error) {
        next(error);
    }
};

export const postEquipment = async (req, res, next) => {
    try {
        const equipment = await createEquipment(req.userId, req.body);
        res.status(201).json({
            success: true,
            message: "Equipment created successfully",
            data: equipment
        });
    } catch (error) {
        next(error);
    }
};

export const patchEquipment = async (req, res, next) => {
    try {
        const equipment = await updateEquipment(req.validatedParams.id, req.userId, req.body);
        res.status(200).json({
            success: true,
            message: "Equipment updated successfully",
            data: equipment
        });
    } catch (error) {
        next(error);
    }
};

export const deleteEquipment = async (req, res, next) => {
    try {
        await deactivateEquipment(req.validatedParams.id, req.userId);
        res.status(200).json({
            success: true,
            message: "Equipment listing deactivated",
            data: null
        });
    } catch (error) {
        next(error);
    }
};
