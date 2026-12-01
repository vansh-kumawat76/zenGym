import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ["admin", "trainer", "member"],
        required: true
    },
    fitnessMetrics: {
        weightKg: {
            type: Number,
            min: 0
        },
        heightCm: {
            type: Number,
            min: 0
        },
        bmi: {
            type: Number,
            min: 0
        },
        primaryGoal: {
            type: String,
            trim: true
        }
    },
    assignedTrainerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, {
    timestamps: true
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;