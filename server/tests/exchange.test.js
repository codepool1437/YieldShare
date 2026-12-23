import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import ExchangeRequest from "../src/models/ExchangeRequest.js";
import Equipment from "../src/models/Equipment.js";
import User from "../src/models/User.js";
import { createExchange, decideExchange, listExchanges } from "../src/services/exchange.service.js";
import { createExchangeSchema, decideExchangeSchema, exchangeListSchema } from "../src/validators/exchange.schemas.js";
import { isCalendarDate, todayInIndia } from "../src/utils/bookingDate.js";

const owner = "507f1f77bcf86cd799439011";
const requester = "507f191e810c19729de860ea";
const equipmentId = "665f1f77bcf86cd799439011";
const id = "665f1f77bcf86cd799439012";
const input = {equipmentId, requestedDate: "2099-01-01", produceType: "Rice", quantity: 5, unit: "kg", message: ""};
const record = { ...input, _id: id, ownerId: owner, requesterId: requester, status: "pending" };
const session = {};
const query = value => ({ session: vi.fn().mockResolvedValue(value) });

describe("Exchange rules and persistence contract", () => {
    beforeEach(() => {
        vi.spyOn(mongoose.connection, "transaction").mockImplementation(fn => fn(session));
        vi.spyOn(Equipment, "findOneAndUpdate").mockResolvedValue({ _id: equipmentId, ownerId: owner, name: "Tractor", location: "Pune" });
        vi.spyOn(ExchangeRequest, "exists").mockReturnValue(query(null));
        vi.spyOn(ExchangeRequest, "findById").mockReturnValue(query(record));
        vi.spyOn(ExchangeRequest, "findOneAndUpdate").mockResolvedValue({ ...record, status: "accepted" });
        vi.spyOn(ExchangeRequest, "create").mockResolvedValue([record]);
        vi.spyOn(User, "findById").mockReturnValue({ select: () => query({ name: "Farmer" }) });
    });
    it("limits cancellation to requesters of pending offers or participants before the booked day",async()=>{
        ExchangeRequest.findOneAndUpdate.mockResolvedValue({...record,status:"cancelled"});
        expect((await decideExchange(id, requester, "cancelled")).status).toBe("cancelled");
        expect(ExchangeRequest.findOneAndUpdate).toHaveBeenCalledWith(
            {_id:id,$or:[{status:"pending",requesterId:requester},{status:"accepted",requestedDate:{$gt:todayInIndia()},$or:[{requesterId:requester},{ownerId:requester}]}]},
            expect.objectContaining({$set:expect.objectContaining({status:"cancelled"})}),expect.any(Object));
    });
    it("refuses a cancellation if the atomic state check fails",async()=>{
        ExchangeRequest.findOneAndUpdate.mockResolvedValue(null);
        await expect(decideExchange(id,owner,"cancelled")).rejects.toThrow(/cannot be cancelled/);
    });
    afterEach(() => vi.restoreAllMocks());
    it("blocks offers on sample equipment including image slot zero",async()=>{
        Equipment.findOneAndUpdate.mockResolvedValue({_id:equipmentId,ownerId:owner,sampleTile:0});
        await expect(createExchange(requester,input)).rejects.toThrow("Sample equipment cannot be reserved");
        expect(ExchangeRequest.create).not.toHaveBeenCalled();
    });

    it("validates actual dates including leap years and rejects past dates", () => {
        expect(isCalendarDate("2028-02-29")).toBe(true);
        expect(isCalendarDate("2027-02-29")).toBe(false);
        expect(createExchangeSchema.safeParse({...input, requestedDate: "2000-01-01"}).success).toBe(false);
        expect(createExchangeSchema.safeParse({...input, requestedDate: todayInIndia()}).success).toBe(true);
    });
    it("rejects invalid quantities, units, forged owner and status", () => {
        for (const patch of [{quantity: 0}, {quantity: -1}, {unit: "cash"}, {ownerId: owner}, {status: "accepted"}]) {
            expect(createExchangeSchema.safeParse({...input, ...patch}).success).toBe(false);
        }
        expect(decideExchangeSchema.safeParse({status:"pending"}).success).toBe(false);
        expect(exchangeListSchema.safeParse({pageSize:"51"}).success).toBe(false);
    });
    it("declares a partial unique index for accepted bookings", () => {
        expect(ExchangeRequest.schema.indexes()).toEqual(expect.arrayContaining([
            [{equipmentId:1, requestedDate:1}, expect.objectContaining({unique:true, partialFilterExpression:{status:"accepted"}})]
        ]));
    });
    it("creates a request using trusted equipment owner and user identity", async () => {
        expect(await createExchange(requester, input)).toMatchObject({id, status:"pending"});
        expect(ExchangeRequest.create).toHaveBeenCalledWith([expect.objectContaining({ownerId:owner, requesterId:requester, equipmentName:"Tractor"})], {session});
    });
    it("prevents self-booking", async () => {
        await expect(createExchange(owner, input)).rejects.toMatchObject({statusCode:400});
        expect(ExchangeRequest.create).not.toHaveBeenCalled();
    });
    it("rejects archived equipment", async () => {
        Equipment.findOneAndUpdate.mockResolvedValue(null);
        await expect(createExchange(requester, input)).rejects.toMatchObject({statusCode:409});
    });
    it("rejects already booked date", async () => {
        ExchangeRequest.exists.mockReturnValue(query({_id:id}));
        await expect(createExchange(requester, input)).rejects.toMatchObject({statusCode:409});
    });
    it("only lets the equipment owner accept", async () => {
        await expect(decideExchange(id, requester, "accepted")).rejects.toMatchObject({statusCode:403});
        expect(ExchangeRequest.findOneAndUpdate).not.toHaveBeenCalled();
    });
    it("accepts with conditional pending update in the same transaction", async () => {
        expect(await decideExchange(id, owner, "accepted")).toMatchObject({status:"accepted"});
        expect(ExchangeRequest.findOneAndUpdate).toHaveBeenCalledWith({_id:id, ownerId:owner, status:"pending"}, expect.any(Object), expect.objectContaining({session}));
    });
    it("maps index conflicts to 409", async () => {
        ExchangeRequest.findOneAndUpdate.mockRejectedValue({code:11000});
        await expect(decideExchange(id, owner, "accepted")).rejects.toMatchObject({statusCode:409});
    });
    it("rejects second decision on a terminal status", async () => {
        ExchangeRequest.findById.mockReturnValue(query({...record, status:"accepted"}));
        await expect(decideExchange(id, owner, "accepted")).rejects.toMatchObject({statusCode:409});
    });
    it("rejects a pending request without requiring active equipment", async () => {
        ExchangeRequest.findById.mockResolvedValue(record);
        ExchangeRequest.findOneAndUpdate.mockResolvedValue({...record,status:"rejected"});
        expect(await decideExchange(id, owner, "rejected")).toMatchObject({status:"rejected"});
        expect(Equipment.findOneAndUpdate).not.toHaveBeenCalled();
    });
    it("scopes received requests and pagination to authenticated owner", async () => {
        const chain = {sort:()=>chain, skip:()=>chain, limit:()=>chain, lean:async()=>[record]};
        vi.spyOn(ExchangeRequest,"find").mockReturnValue(chain);
        vi.spyOn(ExchangeRequest,"countDocuments").mockResolvedValue(1);
        const result = await listExchanges(owner,{direction:"received",status:"pending",page:1,pageSize:12});
        expect(ExchangeRequest.find).toHaveBeenCalledWith({ownerId:owner,status:"pending"});
        expect(result.pagination.totalItems).toBe(1);
    });
});
