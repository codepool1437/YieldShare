import {describe, it, expect} from "vitest";
import request from "supertest";
import app from "../src/app.js"; 

describe("Health Check API", () => {
    it("should return 200 and success true", async () => {
        const response = await request(app)
            .get("/api/health");

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
    });
});
it("returns a safe JSON response for unknown API routes", async () => {
    const response = await request(app).get("/api/not-a-route");
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
});
