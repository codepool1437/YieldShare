import {isCalendarDate,todayInIndia} from "../utils/bookingDate.js";
import { z } from "zod";
import { EQUIPMENT_CATEGORIES } from "../models/Equipment.js";

const requiredText = (label, max) =>
    z.string().trim().min(1, `${label} is required`).max(max);

const imageUrlSchema = z.string().trim().max(2048).refine((value) => {
    if (value === "") return true;
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
    } catch {
        return false;
    }
}, "Image URL must be a valid HTTP or HTTPS URL without credentials").optional();

export const createEquipmentSchema = z.object({
    name: requiredText("Name", 120),
    description: requiredText("Description", 3000),
    category: z.enum(EQUIPMENT_CATEGORIES),
    location: requiredText("Location", 160),
    imageUrl: imageUrlSchema
}).strict();

export const updateEquipmentSchema = createEquipmentSchema
    .partial()
    .strict()
    .refine((value) => Object.keys(value).length > 0, {
        message: "At least one field must be provided"
    });

export const equipmentIdSchema = z.object({
    id: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid equipment ID")
});

export const marketplaceQuerySchema = z.object({
    day:z.string().refine(v=>isCalendarDate(v)&&v>=todayInIndia()).optional(),
    place:z.string().trim().max(100).optional(),
    sort:z.enum(["name"]).optional(),
    search: z.string().trim().max(100).optional(),
    category: z.enum(EQUIPMENT_CATEGORIES).optional(),
    page: z.preprocess((value) => typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value, z.number().int().positive().max(10000)).default(1),
    pageSize: z.preprocess((value) => typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value, z.number().int().positive().max(50)).default(12)
});
