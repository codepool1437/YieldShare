import mongoose from "mongoose";

export const EQUIPMENT_CATEGORIES = [
    "Tractor",
    "Harvester",
    "Irrigation",
    "Tillage",
    "Sprayer",
    "Other"
];

const equipmentSchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },
        category: {
            type: String,
            required: true,
            enum: EQUIPMENT_CATEGORIES,
            index: true
        },
        location: {
            type: String,
            required: true,
            trim: true,
            maxlength: 160
        },
        imageUrl: {
            type: String,
            trim: true,
            maxlength: 2048,
            validate: {
                validator(value) {
                    if (value == null || value === "") return true;
                    try {
                        const url = new URL(value);
                        return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
                    } catch {
                        return false;
                    }
                },
                message: "Image URL must use HTTP or HTTPS"
            }
        },
        // Internal transaction coordination counter; never exposed or client-editable.
        sampleTile: { type: Number, min: 0, max: 11, immutable: true },
        bookingVersion: { type: Number, default: 0, select: false },
        isActive: {
            type: Boolean,
            default: true,
            index: true
        }
    },
    { timestamps: true }
);

equipmentSchema.index({ isActive: 1, createdAt: -1, _id: -1 });
equipmentSchema.index({ ownerId: 1, createdAt: -1, _id: -1 });
equipmentSchema.index({ category: 1, isActive: 1, createdAt: -1, _id: -1 });

const Equipment = mongoose.model("Equipment", equipmentSchema);

export default Equipment;
