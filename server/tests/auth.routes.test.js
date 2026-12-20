import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import AppError from "../src/utils/AppError.js";
import app from "../src/app.js";
import {
    getCurrentUser,
    loginUser,
    registerUser
} from "../src/services/auth.service.js";

vi.mock("../src/services/auth.service.js", () => ({
    getCurrentUser: vi.fn(),
    loginUser: vi.fn(),
    registerUser: vi.fn()
}));

const TEST_JWT_SECRET = "test-only-secret-for-auth-route-tests";
const TEST_USER_ID = "507f1f77bcf86cd799439011";

const createToken = (payload) =>
    jwt.sign(payload, TEST_JWT_SECRET, { algorithm: "HS256" });

beforeEach(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("Authentication API", () => {
    it("validates and registers with normalized email and a success response", async () => {
        const result = {
            user: { id: "user-1", name: "Farmer", email: "farmer@example.com", location: "Valley" },
            token: "token"
        };
        registerUser.mockResolvedValue(result);

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Farmer",
                email: " FARMER@example.com ",
                password: "password12345",
                location: "Valley"
            });

        expect(response.status).toBe(201);
        expect(response.body).toEqual({
            success: true,
            message: "Registration successful",
            data: result
        });
        expect(registerUser).toHaveBeenCalledWith({
            name: "Farmer",
            email: "farmer@example.com",
            password: "password12345",
            location: "Valley"
        });
    });

    it("validates and logs in with a success response", async () => {
        const result = {
            user: { id: "user-1", name: "Farmer", email: "farmer@example.com", location: "Valley" },
            token: "token"
        };
        loginUser.mockResolvedValue(result);

        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: "FARMER@example.com", password: "password12345" });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            success: true,
            message: "Login successful",
            data: result
        });
        expect(loginUser).toHaveBeenCalledWith({
            email: "farmer@example.com",
            password: "password12345"
        });
    });

    it("returns structured validation errors without calling the service", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ name: "Farmer", email: "invalid", password: "short", location: "" });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
        expect(response.body.data.errors).toEqual(expect.arrayContaining([
            expect.objectContaining({ field: "email" }),
            expect.objectContaining({ field: "password" }),
            expect.objectContaining({ field: "location" })
        ]));
        expect(registerUser).not.toHaveBeenCalled();
    });

    it("handles malformed JSON with a safe error response", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .set("Content-Type", "application/json")
            .send('{"email":');

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            success: false,
            message: "Malformed JSON request body",
            data: null
        });
    });

    it("preserves safe AppError statuses and hides unexpected error details", async () => {
        registerUser.mockRejectedValueOnce(new AppError("Email already registered", 409));
        const conflict = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Farmer",
                email: "farmer@example.com",
                password: "password12345",
                location: "Valley"
            });

        expect(conflict.status).toBe(409);
        expect(conflict.body.message).toBe("Email already registered");

        loginUser.mockRejectedValueOnce(new Error("Database connection string leaked"));
        const unexpected = await request(app)
            .post("/api/auth/login")
            .send({ email: "farmer@example.com", password: "password12345" });

        expect(unexpected.status).toBe(500);
        expect(unexpected.body).toEqual({
            success: false,
            message: "Internal server error",
            data: null
        });
        expect(JSON.stringify(unexpected.body)).not.toContain("Database connection string");
    });

    it("keeps the existing health check available", async () => {
        const response = await request(app).get("/api/health");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });

    it("returns the current user when a valid JWT is provided", async () => {
        const user = {
            id: TEST_USER_ID,
            name: "Farmer",
            email: "farmer@example.com",
            location: "Valley"
        };
        getCurrentUser.mockResolvedValue(user);

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${createToken({ sub: TEST_USER_ID })}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            success: true,
            message: "User retrieved successfully",
            data: user
        });
        expect(getCurrentUser).toHaveBeenCalledWith(TEST_USER_ID);
        expect(JSON.stringify(response.body)).not.toMatch(/passwordHash/i);
    });

    it("rejects access to the current-user route without a JWT", async () => {
        const response = await request(app).get("/api/auth/me");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Authentication required");
        expect(getCurrentUser).not.toHaveBeenCalled();
    });

    it("rejects an invalid JWT without accessing the current-user service", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid or expired token");
        expect(getCurrentUser).not.toHaveBeenCalled();
    });

    it("rejects a validly signed JWT with a non-object payload", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${createToken("not-an-object")}`);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid token");
        expect(getCurrentUser).not.toHaveBeenCalled();
    });
});
