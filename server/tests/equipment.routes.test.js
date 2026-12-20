import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import AppError from "../src/utils/AppError.js";
import {
    createEquipment,
    deactivateEquipment,
    getEquipment,
    listEquipment,
    listMyEquipment,
    updateEquipment
} from "../src/services/equipment.service.js";

vi.mock("../src/services/equipment.service.js", () => ({
    createEquipment: vi.fn(),
    deactivateEquipment: vi.fn(),
    getEquipment: vi.fn(),
    listEquipment: vi.fn(),
    listMyEquipment: vi.fn(),
    updateEquipment: vi.fn()
}));

const SECRET = "equipment-test-secret-long-enough";
const OWNER_ID = "507f1f77bcf86cd799439011";
const OTHER_OWNER_ID = "507f191e810c19729de860ea";
const EQUIPMENT_ID = "665f1f77bcf86cd799439011";
const tokenFor = (id = OWNER_ID) =>
    jwt.sign({ sub: id }, SECRET, { algorithm: "HS256" });

const equipment = {
    id: EQUIPMENT_ID,
    name: "Community tractor",
    description: "A reliable tractor.",
    category: "Tractor",
    location: "Green Valley",
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    owner: { id: OWNER_ID, name: "Farmer", location: "Green Valley" }
};

beforeEach(() => {
    process.env.JWT_SECRET = SECRET;
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("Equipment API", () => {
    it("creates valid equipment using the authenticated owner, not request data", async () => {
        createEquipment.mockResolvedValue(equipment);
        const response = await request(app)
            .post("/api/equipment")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .send({
                name: equipment.name,
                description: equipment.description,
                category: equipment.category,
                location: equipment.location,
                ownerId: OTHER_OWNER_ID
            });

        expect(response.status).toBe(400);
        expect(createEquipment).not.toHaveBeenCalled();

        const valid = await request(app)
            .post("/api/equipment")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .send({
                name: equipment.name,
                description: equipment.description,
                category: equipment.category,
                location: equipment.location
            });

        expect(valid.status).toBe(201);
        expect(createEquipment).toHaveBeenCalledWith(OWNER_ID, {
            name: equipment.name,
            description: equipment.description,
            category: equipment.category,
            location: equipment.location
        });
        expect(valid.body.data.owner).toEqual(equipment.owner);
    });

    it("rejects missing authentication and invalid create data", async () => {
        const unauthenticated = await request(app).post("/api/equipment").send({});
        expect(unauthenticated.status).toBe(401);

        const invalid = await request(app)
            .post("/api/equipment")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .send({ name: "", category: "Invalid" });
        expect(invalid.status).toBe(400);
        expect(createEquipment).not.toHaveBeenCalled();
    });

    it("validates ObjectIds before reading equipment", async () => {
        const response = await request(app).get("/api/equipment/not-an-id");
        expect(response.status).toBe(400);
        expect(getEquipment).not.toHaveBeenCalled();
    });

    it("returns marketplace filters and pagination defaults to the service", async () => {
        listEquipment.mockResolvedValue({
            items: [equipment],
            pagination: { page: 2, pageSize: 12, totalItems: 13, totalPages: 2 }
        });

        const response = await request(app)
            .get("/api/equipment?search=tractor&category=Tractor&page=2");

        expect(response.status).toBe(200);
        expect(listEquipment).toHaveBeenCalledWith({
            search: "tractor",
            category: "Tractor",
            page: 2,
            pageSize: 12
        });
        expect(response.body.data.pagination.totalPages).toBe(2);
    });

    it("rejects invalid filters and page sizes", async () => {
        const invalidCategory = await request(app).get("/api/equipment?category=OtherThing");
        const invalidPageSize = await request(app).get("/api/equipment?pageSize=100");

        expect(invalidCategory.status).toBe(400);
        expect(invalidPageSize.status).toBe(400);
        expect(listEquipment).not.toHaveBeenCalled();
    });

    it("restricts listing updates to their owner", async () => {
        updateEquipment.mockRejectedValueOnce(
            new AppError("You are not allowed to manage this equipment", 403)
        );

        const response = await request(app)
            .patch(`/api/equipment/${EQUIPMENT_ID}`)
            .set("Authorization", `Bearer ${tokenFor(OTHER_OWNER_ID)}`)
            .send({ location: "New location" });

        expect(response.status).toBe(403);
        expect(updateEquipment).toHaveBeenCalledWith(
            EQUIPMENT_ID,
            OTHER_OWNER_ID,
            { location: "New location" }
        );
    });

    it("forwards soft-deactivation requests without permanently deleting", async () => {
        deactivateEquipment.mockResolvedValue(undefined);
        const response = await request(app)
            .delete(`/api/equipment/${EQUIPMENT_ID}`)
            .set("Authorization", `Bearer ${tokenFor()}`);

        expect(response.status).toBe(200);
        expect(deactivateEquipment).toHaveBeenCalledWith(EQUIPMENT_ID, OWNER_ID);
        expect(response.body.data).toBeNull();
    });

    it("rejects unauthorized deletion attempts", async () => {
        deactivateEquipment.mockRejectedValueOnce(new AppError("denied", 403));
        const response = await request(app)
            .delete(`/api/equipment/${EQUIPMENT_ID}`)
            .set("Authorization", `Bearer ${tokenFor(OTHER_OWNER_ID)}`);

        expect(response.status).toBe(403);
    });

    it("loads the current owner's listings only after authentication", async () => {
        listMyEquipment.mockResolvedValue({
            items: [equipment],
            pagination: { page: 1, pageSize: 12, totalItems: 1, totalPages: 1 }
        });
        const response = await request(app)
            .get("/api/equipment/mine?page=1")
            .set("Authorization", `Bearer ${tokenFor()}`);

        expect(response.status).toBe(200);
        expect(listMyEquipment).toHaveBeenCalledWith(OWNER_ID, { page: 1, pageSize: 12 });
    });
});
