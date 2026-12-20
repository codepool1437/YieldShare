import { afterEach, describe, expect, it, vi } from "vitest";
import AppError from "../src/utils/AppError.js";
import Equipment from "../src/models/Equipment.js";
import {
    deactivateEquipment,
    createEquipment,
    updateEquipment,
    listEquipment
} from "../src/services/equipment.service.js";

vi.mock("../src/models/Equipment.js", () => ({
    default: {
        create: vi.fn(),
        findOneAndUpdate: vi.fn(),
        find: vi.fn(),
        countDocuments: vi.fn(),
        findOne: vi.fn(),
        updateOne: vi.fn()
    }
}));

const makeQuery = (result) => {
    const query = {
        sort: vi.fn(() => query),
        skip: vi.fn(() => query),
        limit: vi.fn(() => query),
        populate: vi.fn(() => Promise.resolve(result))
    };
    return query;
};

afterEach(() => {
    vi.clearAllMocks();
});

describe("equipment service", () => {
    it("escapes search text and builds active category pagination with deterministic ordering", async () => {
        const query = makeQuery([]);
        Equipment.find.mockReturnValue(query);
        Equipment.countDocuments.mockResolvedValue(0);

        const result = await listEquipment({
            search: "tractor.*",
            category: "Tractor",
            page: 3,
            pageSize: 10
        });

        const filter = Equipment.find.mock.calls[0][0];
        expect(filter.isActive).toBe(true);
        expect(filter.category).toBe("Tractor");
        expect(filter.$or[0].name.$regex).toBe("tractor\\.\\*");
        expect(filter.$or[0].name.$options).toBe("i");
        expect(query.sort).toHaveBeenCalledWith({ createdAt: -1, _id: -1 });
        expect(query.skip).toHaveBeenCalledWith(20);
        expect(query.limit).toHaveBeenCalledWith(10);
        expect(query.populate).toHaveBeenCalledWith("ownerId", "name location");
        expect(result.pagination).toEqual({
            page: 3,
            pageSize: 10,
            totalItems: 0,
            totalPages: 0
        });
    });

    it("soft-deactivates only an active listing owned by the caller", async () => {
        const equipmentId = "665f1f77bcf86cd799439011";
        const ownerId = "507f1f77bcf86cd799439011";
        Equipment.findOne.mockResolvedValueOnce({
            ownerId: { toString: () => ownerId }
        });
        Equipment.updateOne.mockResolvedValue({ modifiedCount: 1 });

        await deactivateEquipment(equipmentId, ownerId);

        expect(Equipment.updateOne).toHaveBeenCalledWith(
            { _id: equipmentId, ownerId, isActive: true },
            { $set: { isActive: false } }
        );
    });

    it("rejects owner mutations for another user's listing", async () => {
        const equipmentId = "665f1f77bcf86cd799439011";
        Equipment.findOne.mockResolvedValueOnce({
            ownerId: { toString: () => "507f191e810c19729de860ea" }
        });

        await expect(deactivateEquipment(
            equipmentId,
            "507f1f77bcf86cd799439011"
        )).rejects.toMatchObject({
            message: "You are not allowed to manage this equipment",
            statusCode: 403
        });
        expect(Equipment.updateOne).not.toHaveBeenCalled();
    });
});

it("reports a concurrent deactivation rather than returning a false success", async () => {
    const equipmentId = "665f1f77bcf86cd799439011";
    const ownerId = "507f1f77bcf86cd799439011";
    Equipment.findOne.mockResolvedValueOnce({ ownerId: { toString: () => ownerId } });
    Equipment.updateOne.mockResolvedValueOnce({ modifiedCount: 0 });
    await expect(deactivateEquipment(equipmentId, ownerId)).rejects.toMatchObject({ statusCode: 404 });
});

it("uses authenticated ownership and never persists protected input fields", async () => {
    const ownerId = "507f1f77bcf86cd799439011";
    const doc = {
        _id: "665f1f77bcf86cd799439011",
        ownerId: { _id: ownerId, name: "Owner", location: "Pune" },
        name: "Tractor",
        populate: vi.fn().mockResolvedValue(undefined)
    };
    Equipment.create.mockResolvedValueOnce(doc);
    const result = await createEquipment(ownerId, { name: "Tractor", ownerId: "bad-id", isActive: false });
    expect(Equipment.create.mock.calls[0][0].ownerId.toString()).toBe(ownerId);
    expect(Equipment.create.mock.calls[0][0]).not.toHaveProperty("isActive");
    expect(result.owner).toEqual({ id: ownerId, name: "Owner", location: "Pune" });
});

it("does not return a separately fetched stale document after update", async () => {
    const ownerId = "507f1f77bcf86cd799439011";
    const id = "665f1f77bcf86cd799439011";
    Equipment.findOne.mockResolvedValueOnce({ ownerId });
    const doc = { _id: id, name: "Updated", ownerId: { _id: ownerId, name: "Owner", location: "Pune" }, populate: vi.fn().mockResolvedValue(undefined) };
    Equipment.findOneAndUpdate.mockResolvedValueOnce(doc);
    const result = await updateEquipment(id, ownerId, { name: "Updated", imageUrl: "", ownerId: "bad", isActive: false });
    expect(Equipment.findOneAndUpdate).toHaveBeenCalledWith({ _id: id, ownerId, isActive: true }, { $set: { name: "Updated" }, $unset: { imageUrl: 1 } }, { new: true, runValidators: true });
    expect(result.name).toBe("Updated");
    expect(Equipment.findOne).toHaveBeenCalledTimes(1);
});
