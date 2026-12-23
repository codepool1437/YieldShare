import ExchangeRequest from "../models/ExchangeRequest.js";
import mongoose from "mongoose";
import Equipment from "../models/Equipment.js";
import AppError from "../utils/AppError.js";

const PUBLIC_OWNER_FIELDS = "name location";
const EDITABLE_FIELDS = ["name", "description", "category", "location", "imageUrl"];
const pickEditable = (data) => Object.fromEntries(
    EDITABLE_FIELDS.filter((key) => Object.hasOwn(data, key)).map((key) => [key, data[key]])
);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const serializeEquipment = (equipment) => {
    const item = equipment.toObject ? equipment.toObject() : equipment;
    const owner = item.ownerId;
    return {
        id: item._id.toString(),
        name: item.name,
        description: item.description,
        category: item.category,
        ...(Number.isInteger(item.sampleTile) ? {sampleTile:item.sampleTile} : {}),
        location: item.location,
        ...(item.imageUrl ? { imageUrl: item.imageUrl } : {}),
        isActive: item.isActive,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        owner: owner && typeof owner.name === "string" && owner._id
            ? {
                id: owner._id.toString(),
                name: owner.name,
                location: owner.location
            }
            : null
    };
};

const populateOwner = (query) => query.populate("ownerId", PUBLIC_OWNER_FIELDS);

const ensureActiveEquipment = async (id) => {
    const equipment = await populateOwner(
        Equipment.findOne({ _id: id, isActive: true })
    );
    if (!equipment) throw new AppError("Equipment not found", 404);
    return equipment;
};

const ensureOwner = async (id, ownerId) => {
    const equipment = await Equipment.findOne({ _id: id, isActive: true });
    if (!equipment) throw new AppError("Equipment not found", 404);
    if (equipment.ownerId.toString() !== ownerId) {
        throw new AppError("You are not allowed to manage this equipment", 403);
    }
    return equipment;
};

export const listEquipment = async ({ search, category, page, pageSize, place, day, sort }) => {
    const filter = { isActive: true };
    if (category) filter.category = category;
    if(place) filter.location = {$regex:escapeRegex(place), $options:"i"};
    if(day) filter._id = {$nin:await ExchangeRequest.distinct("equipmentId",{requestedDate:day,status:"accepted"})};
    if (search) {
        const escaped = escapeRegex(search);
        filter.$or = [
            { name: { $regex: escaped, $options: "i" } },
            { description: { $regex: escaped, $options: "i" } },
            { location: { $regex: escaped, $options: "i" } }
        ];
    }

    const skip = (page - 1) * pageSize;
    const [records, totalItems] = await Promise.all([
        populateOwner(
            Equipment.find(filter)
                .sort(sort==="name"? {name:1,_id:1}:{ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(pageSize)
        ),
        Equipment.countDocuments(filter)
    ]);

    return {
        items: records.map(serializeEquipment),
        pagination: {
            page,
            pageSize,
            totalItems,
            totalPages: Math.ceil(totalItems / pageSize)
        }
    };
};

export const listMyEquipment = async (ownerId, { page, pageSize }) => {
    const filter = { ownerId };
    const skip = (page - 1) * pageSize;
    const [records, totalItems] = await Promise.all([
        populateOwner(
            Equipment.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(pageSize)
        ),
        Equipment.countDocuments(filter)
    ]);

    return {
        items: records.map(serializeEquipment),
        pagination: {
            page,
            pageSize,
            totalItems,
            totalPages: Math.ceil(totalItems / pageSize)
        }
    };
};

export const getEquipment = async (id) =>
    serializeEquipment(await ensureActiveEquipment(id));

export const createEquipment = async (ownerId, data) => {
    const equipment = await Equipment.create({
        ...pickEditable(data),
        imageUrl: data.imageUrl || undefined,
        ownerId: new mongoose.Types.ObjectId(ownerId)
    });
    await equipment.populate("ownerId", PUBLIC_OWNER_FIELDS);
    return serializeEquipment(equipment);
};

export const updateEquipment = async (id, ownerId, data) => {
    await ensureOwner(id, ownerId);
    const update = pickEditable(data);
    const unset = {};
    if (update.imageUrl === "") {
        delete update.imageUrl;
        unset.imageUrl = 1;
    }
    const equipment = await Equipment.findOneAndUpdate(
        { _id: id, ownerId, isActive: true },
        { $set: update, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
        { new: true, runValidators: true }
    );
    if (!equipment) throw new AppError("Equipment not found", 404);
    await equipment.populate("ownerId", PUBLIC_OWNER_FIELDS);
    return serializeEquipment(equipment);
};

export const deactivateEquipment = async (id, ownerId) => {
    await ensureOwner(id, ownerId);
    const result = await Equipment.updateOne(
        { _id: id, ownerId, isActive: true },
        { $set: { isActive: false } }
    );
    if (result.modifiedCount !== 1) throw new AppError("Equipment not found or already deactivated", 404);
};
