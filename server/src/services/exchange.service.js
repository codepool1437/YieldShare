import mongoose from "mongoose";
import Equipment from "../models/Equipment.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { isCalendarDate, todayInIndia } from "../utils/bookingDate.js";

const serialize = (record) => ({
    id: String(record._id),
    equipmentId: String(record.equipmentId),
    ownerId: String(record.ownerId),
    requesterId: String(record.requesterId),
    equipmentName: record.equipmentName,
    equipmentLocation: record.equipmentLocation,
    ownerName: record.ownerName,
    requesterName: record.requesterName,
    requestedDate: record.requestedDate,
    produceType: record.produceType,
    quantity: record.quantity,
    unit: record.unit,
    message: record.message,
    status: record.status,
    decidedAt: record.decidedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt
});

function assertFutureDate(date) {
    if (!isCalendarDate(date) || date < todayInIndia()) throw new AppError("Booking date cannot be invalid or in the past", 400);
}

function assertOwnerPending(record, userId) {
    if (!record) throw new AppError("Exchange request not found", 404);
    if (String(record.ownerId) !== String(userId)) throw new AppError("Only the equipment owner can decide this request", 403);
    if (record.status !== "pending") throw new AppError("This request has already been decided", 409);
}

// A real write on the equipment document serializes booking decisions against
// other booking transactions and against equipment archival. The increment rolls
// back if the transaction fails. Existing documents need no migration.
async function lockActiveEquipment(equipmentId, session, ownerId) {
    const filter = { _id: equipmentId, isActive: true, ...(ownerId ? { ownerId } : {}) };
    const equipment = await Equipment.findOneAndUpdate(
        filter, { $inc: { bookingVersion: 1 } }, { new: true, session, timestamps: false }
    );
    if (!equipment) throw new AppError("Equipment is unavailable or has been deactivated", 409);
    return equipment;
}

const slotFilter = (equipmentId, requestedDate) => ({ equipmentId, requestedDate, status: "accepted" });

export async function createExchange(requesterId, input) {
    assertFutureDate(input.requestedDate);
    return mongoose.connection.transaction(async (session) => {
        assertFutureDate(input.requestedDate);
        const equipment = await lockActiveEquipment(input.equipmentId, session);
        if (Number.isInteger(equipment.sampleTile)) throw new AppError("Sample equipment cannot be reserved", 409);
        if (String(equipment.ownerId) === String(requesterId)) throw new AppError("You cannot request your own equipment", 400);
        if (await ExchangeRequest.exists(slotFilter(equipment._id, input.requestedDate)).session(session)) {
            throw new AppError("Equipment is already booked on that date", 409);
        }
        const requester = await User.findById(requesterId).select("name").session(session);
        const owner = await User.findById(equipment.ownerId).select("name").session(session);
        if (!requester || !owner) throw new AppError("An account for this exchange is unavailable", 404);
        const [record] = await ExchangeRequest.create([{
            equipmentId: equipment._id, ownerId: equipment.ownerId, requesterId,
            equipmentName: equipment.name, equipmentLocation: equipment.location,
            ownerName: owner.name, requesterName: requester.name,
            requestedDate: input.requestedDate, produceType: input.produceType,
            quantity: input.quantity, unit: input.unit, message: input.message || ""
        }], { session });
        return serialize(record);
    });
}

export async function listExchanges(userId, { direction, status, page, pageSize }) {
    const filter = {
        [direction === "received" ? "ownerId" : "requesterId"]: userId,
        ...(status ? { status } : {})
    };
    const [items, totalItems] = await Promise.all([
        ExchangeRequest.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
        ExchangeRequest.countDocuments(filter)
    ]);
    return { items: items.map(serialize), pagination: { page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize) } };
}

export async function decideExchange(id, userId, status) {
    if (status === "cancelled") {
        // Check membership, state and cutoff in the same atomic update.
        const changed = await ExchangeRequest.findOneAndUpdate({
            _id: id,
            $or: [
                { status: "pending", requesterId: userId },
                { status: "accepted", requestedDate: { $gt: todayInIndia() },
                    $or: [{ requesterId: userId }, { ownerId: userId }] }
            ]
        }, { $set: { status, decidedAt: new Date() } }, { new: true, runValidators: true });
        if (!changed) throw new AppError("This exchange cannot be cancelled by this account or at this time.", 409);
        return serialize(changed);
    }
    if (!["accepted", "rejected"].includes(status)) throw new AppError("Invalid decision", 400);
    if (status === "rejected") {
        const record = await ExchangeRequest.findById(id);
        assertOwnerPending(record, userId);
        const changed = await ExchangeRequest.findOneAndUpdate(
            { _id: id, ownerId: userId, status: "pending" }, { $set: { status, decidedAt: new Date() } }, { new: true, runValidators: true }
        );
        if (!changed) throw new AppError("This request has already been decided", 409);
        return serialize(changed);
    }
    try {
        return await mongoose.connection.transaction(async (session) => {
            const record = await ExchangeRequest.findById(id).session(session);
            assertOwnerPending(record, userId);
            assertFutureDate(record.requestedDate);
            await lockActiveEquipment(record.equipmentId, session, userId);
            if (await ExchangeRequest.exists(slotFilter(record.equipmentId, record.requestedDate)).session(session)) {
                throw new AppError("Equipment is already booked on that date", 409);
            }
            const changed = await ExchangeRequest.findOneAndUpdate(
                { _id: id, ownerId: userId, status: "pending" }, { $set: { status, decidedAt: new Date() } },
                { new: true, runValidators: true, session }
            );
            if (!changed) throw new AppError("This request has already been decided", 409);
            return serialize(changed);
        });
    } catch (error) {
        if (error.code === 11000) throw new AppError("Equipment is already booked on that date", 409);
        throw error;
    }
}

export async function getAvailability(equipmentId) {
    if (!await Equipment.exists({ _id: equipmentId, isActive: true })) throw new AppError("Equipment not found", 404);
    const bookedDates = await ExchangeRequest.distinct("requestedDate", {
        equipmentId, status: "accepted", requestedDate: { $gte: todayInIndia() }
    });
    return { bookedDates: bookedDates.sort(), timeZone: "Asia/Kolkata" };
}

export async function getExchangeSummary(userId) {
    const [activeListings, sentPending, receivedPending, upcomingBookings] = await Promise.all([
        Equipment.countDocuments({ ownerId: userId, isActive: true }),
        ExchangeRequest.countDocuments({ requesterId: userId, status: "pending" }),
        ExchangeRequest.countDocuments({ ownerId: userId, status: "pending" }),
        ExchangeRequest.countDocuments({ $or: [{ ownerId: userId }, { requesterId: userId }], status: "accepted", requestedDate: { $gte: todayInIndia() } })
    ]);
    return { activeListings, sentPending, receivedPending, upcomingBookings };
}
