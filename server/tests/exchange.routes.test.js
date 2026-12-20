import { beforeEach, afterEach, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import * as service from "../src/services/exchange.service.js";
import AppError from "../src/utils/AppError.js";
vi.mock("../src/services/exchange.service.js", () => ({
    createExchange: vi.fn(), listExchanges: vi.fn(), decideExchange: vi.fn(), getAvailability: vi.fn(), getExchangeSummary: vi.fn()
}));
const id = "507f1f77bcf86cd799439011";
const otherId = "507f191e810c19729de860ea";
const secret = "exchange-tests-secret-32-characters";
const token = () => "Bearer " + jwt.sign({sub:id}, secret, {algorithm:"HS256"});
const input = {equipmentId:otherId, requestedDate:"2099-01-01", produceType:"Rice", quantity:5, unit:"kg"};
beforeEach(() => { process.env.JWT_SECRET = secret; });
afterEach(() => vi.resetAllMocks());
it("requires authentication for private endpoints", async () => {
    expect((await request(app).get("/api/exchanges")).status).toBe(401);
    expect((await request(app).get("/api/exchanges/summary")).status).toBe(401);
    expect((await request(app).post("/api/exchanges").send(input)).status).toBe(401);
});
it("validates payload before invoking service", async () => {
    const response = await request(app).post("/api/exchanges").set("Authorization",token()).send({...input,quantity:0});
    expect(response.status).toBe(400);
    expect(service.createExchange).not.toHaveBeenCalled();
});
it("creates using JWT identity and normalized body", async () => {
    service.createExchange.mockResolvedValue({id:otherId,status:"pending"});
    const response = await request(app).post("/api/exchanges").set("Authorization",token()).send(input);
    expect(response.status).toBe(201);
    expect(service.createExchange).toHaveBeenCalledWith(id,{...input,message:""});
    expect(response.body.data.status).toBe("pending");
});
it("forwards validated list filters", async () => {
    service.listExchanges.mockResolvedValue({items:[]});
    expect((await request(app).get("/api/exchanges?direction=received&page=2").set("Authorization",token())).status).toBe(200);
    expect(service.listExchanges).toHaveBeenCalledWith(id,{direction:"received",page:2,pageSize:12});
});
it("uses validated ID and user for decision", async () => {
    service.decideExchange.mockRejectedValue(new AppError("Date already booked",409));
    const response = await request(app).patch("/api/exchanges/"+otherId+"/status").set("Authorization",token()).send({status:"accepted"});
    expect(response.status).toBe(409);
    expect(service.decideExchange).toHaveBeenCalledWith(otherId,id,"accepted");
});
it("returns public availability and validates ID", async () => {
    service.getAvailability.mockResolvedValue({bookedDates:[]});
    expect((await request(app).get("/api/exchanges/availability/bad")).status).toBe(400);
    expect((await request(app).get("/api/exchanges/availability/"+otherId)).status).toBe(200);
    expect(service.getAvailability).toHaveBeenCalledWith(otherId);
});
it("returns dashboard summary for authenticated user", async () => {
    service.getExchangeSummary.mockResolvedValue({activeListings:1});
    expect((await request(app).get("/api/exchanges/summary").set("Authorization",token())).body.data.activeListings).toBe(1);
    expect(service.getExchangeSummary).toHaveBeenCalledWith(id);
});
