import { describe, expect, it } from "vitest";
import {
    createEquipmentSchema,
    equipmentIdSchema,
    marketplaceQuerySchema,
    updateEquipmentSchema
} from "../src/validators/equipment.schemas.js";

const validListing = {
    name: "Community tractor",
    description: "A well maintained tractor for small farms.",
    category: "Tractor",
    location: "Green Valley"
};

describe("equipment request schemas", () => {
    it("accepts valid create data and optional HTTP image URL", () => {
        expect(createEquipmentSchema.safeParse({
            ...validListing,
            imageUrl: "https://example.test/tractor.jpg"
        }).success).toBe(true);
    });

    it("rejects missing fields, invalid categories, non-HTTP URLs, and owner injection", () => {
        expect(createEquipmentSchema.safeParse({ ...validListing, name: " " }).success).toBe(false);
        expect(createEquipmentSchema.safeParse({ ...validListing, category: "Livestock" }).success).toBe(false);
        expect(createEquipmentSchema.safeParse({ ...validListing, imageUrl: "javascript:alert(1)" }).success).toBe(false);
        expect(createEquipmentSchema.safeParse({ ...validListing, ownerId: "507f1f77bcf86cd799439011" }).success).toBe(false);
    });

    it("requires an update field and validates IDs", () => {
        expect(updateEquipmentSchema.safeParse({}).success).toBe(false);
        expect(updateEquipmentSchema.safeParse({ location: "New location" }).success).toBe(true);
        expect(equipmentIdSchema.safeParse({ id: "507f1f77bcf86cd799439011" }).success).toBe(true);
        expect(equipmentIdSchema.safeParse({ id: "not-an-id" }).success).toBe(false);
    });

    it("defaults pagination and enforces the maximum page size", () => {
        expect(marketplaceQuerySchema.parse({})).toEqual({
            page: 1,
            pageSize: 12
        });
        expect(marketplaceQuerySchema.parse({ pageSize: "50" }).pageSize).toBe(50);
        expect(marketplaceQuerySchema.safeParse({ pageSize: "51" }).success).toBe(false);
        expect(marketplaceQuerySchema.safeParse({ category: "Unknown" }).success).toBe(false);
    });
});

describe("equipment validation edge cases", () => {
    it("handles malformed image URLs without throwing and rejects embedded credentials", () => {
        for (const imageUrl of ["not a url", "https://user:pass@example.test/a.jpg", "https://example.test/" + "x".repeat(2048)]) {
            expect(createEquipmentSchema.safeParse({ ...validListing, imageUrl }).success).toBe(false);
        }
        expect(createEquipmentSchema.parse({ ...validListing, imageUrl: "  " }).imageUrl).toBe("");
    });
    it("rejects ambiguous or unbounded pagination", () => {
        for (const page of ["10001", "1.5", ["2"], "0", "1e2"]) {
            expect(marketplaceQuerySchema.safeParse({ page }).success).toBe(false);
        }
    });
});
it("normalizes location and accepts future booking searches",()=>{
 expect(marketplaceQuerySchema.parse({place:' Pune ',day:'2099-05-01',sort:'name'})).toMatchObject({place:'Pune',day:'2099-05-01',sort:'name'})
})
it("rejects past dates, invalid calendars and unknown sort fields",()=>{
 for(const q of [{day:'1999-08-16'},{day:'2099-02-29'},{sort:'ownerId'},{place:'x'.repeat(101)}])expect(marketplaceQuerySchema.safeParse(q).success).toBe(false)
})
