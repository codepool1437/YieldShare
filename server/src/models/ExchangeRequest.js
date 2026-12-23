import mongoose from "mongoose";

export const EXCHANGE_STATUSES = ["pending", "accepted", "rejected", "cancelled"];
export const PRODUCE_UNITS = ["kg", "quintal", "tonne", "litre", "piece"];

const exchangeSchema = new mongoose.Schema({
    equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true, immutable: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    equipmentName: { type: String, required: true, immutable: true },
    equipmentLocation: { type: String, required: true, immutable: true },
    ownerName: { type: String, required: true, immutable: true },
    requesterName: { type: String, required: true, immutable: true },
    requestedDate: { type: String, required: true, immutable: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    produceType: { type: String, required: true, trim: true, maxlength: 100, immutable: true },
    quantity: { type: Number, required: true, min: 0.001, max: 1000000, immutable: true },
    unit: { type: String, enum: PRODUCE_UNITS, required: true, immutable: true },
    message: { type: String, trim: true, maxlength: 500, default: "", immutable: true },
    status: { type: String, enum: EXCHANGE_STATUSES, default: "pending", required: true },
    decidedAt: { type: Date, default: null }
}, { timestamps: true });

// The database, not an application-side availability check, is the final booking invariant.
exchangeSchema.index(
    { equipmentId: 1, requestedDate: 1 },
    { name: "one_accepted_booking_per_equipment_day", unique: true, partialFilterExpression: { status: "accepted" } }
);
exchangeSchema.index({ requesterId: 1, createdAt: -1, _id: -1 });
exchangeSchema.index({ ownerId: 1, createdAt: -1, _id: -1 });
exchangeSchema.index({ ownerId: 1, status: 1 });
exchangeSchema.index({ requesterId: 1, status: 1 });

export default mongoose.model("ExchangeRequest", exchangeSchema);
