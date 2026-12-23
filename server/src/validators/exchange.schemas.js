import { z } from "zod";
import { EXCHANGE_STATUSES, PRODUCE_UNITS } from "../models/ExchangeRequest.js";
import { isCalendarDate, todayInIndia } from "../utils/bookingDate.js";

const id = z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");
const date = z.string().refine(isCalendarDate, "Enter a real date in YYYY-MM-DD format")
    .refine(value => value >= todayInIndia(), "Booking date cannot be in the past");
const page = (fallback, max) => z.preprocess(
    value => typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value,
    z.number().int().min(1).max(max)
).default(fallback);

export const createExchangeSchema = z.object({
    equipmentId: id,
    requestedDate: date,
    produceType: z.string().trim().min(1).max(100),
    quantity: z.number().finite().min(0.001).max(1000000),
    unit: z.enum(PRODUCE_UNITS),
    message: z.string().trim().max(500).default("")
}).strict();

export const decideExchangeSchema = z.object({ status: z.enum(["accepted", "rejected", "cancelled"]) }).strict();
export const exchangeIdSchema = z.object({ id });
export const availabilityIdSchema = z.object({ equipmentId: id });
export const exchangeListSchema = z.object({
    direction: z.enum(["sent", "received"]).default("sent"),
    status: z.enum(EXCHANGE_STATUSES).optional(),
    page: page(1, 10000),
    pageSize: page(12, 50)
}).strict();
