import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../src/validators/auth.schemas.js";

describe("authentication request schemas", () => {
    it("normalizes registration and login emails without changing passwords", () => {
        const registerResult = registerSchema.safeParse({
            name: "  Farmer  ",
            email: "  FARMER@example.com ",
            password: "  password123  ",
            location: "  Green Valley  "
        });
        const loginResult = loginSchema.safeParse({
            email: " FARMER@example.com ",
            password: "  password123  "
        });

        expect(registerResult.success).toBe(true);
        if (registerResult.success) {
            expect(registerResult.data).toEqual({
                name: "Farmer",
                email: "farmer@example.com",
                password: "  password123  ",
                location: "Green Valley"
            });
        }

        expect(loginResult.success).toBe(true);
        if (loginResult.success) {
            expect(loginResult.data).toEqual({
                email: "farmer@example.com",
                password: "  password123  "
            });
        }
    });

    it("enforces registration password character and UTF-8 byte limits", () => {
        const base = {
            name: "Farmer",
            email: "farmer@example.com",
            location: "Green Valley"
        };

        expect(registerSchema.safeParse({ ...base, password: "12345678901" }).success)
            .toBe(false);
        expect(registerSchema.safeParse({ ...base, password: "😀".repeat(18) }).success)
            .toBe(true);
        expect(registerSchema.safeParse({ ...base, password: "😀".repeat(19) }).success)
            .toBe(false);
    });

    it("requires login passwords but does not trim them", () => {
        expect(loginSchema.safeParse({
            email: "farmer@example.com",
            password: ""
        }).success).toBe(false);
        expect(loginSchema.safeParse({
            email: "farmer@example.com",
            password: " "
        }).success).toBe(true);
    });
});
