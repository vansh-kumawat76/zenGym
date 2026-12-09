
import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    weight: {
      type: Number,
      required: true,
      min: 1,
    },

    height: {
      type: Number,
      min: 1,
    },

    bodyFat: {
      type: Number,
      min: 0,
      max: 100,
    },

    chest: {
      type: Number,
      min: 0,
    },

    waist: {
      type: Number,
      min: 0,
    },

    hips: {
      type: Number,
      min: 0,
    },

    arms: {
      type: Number,
      min: 0,
    },

    thighs: {
      type: Number,
      min: 0,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Progress =
  mongoose.models.Progress || mongoose.model("Progress", progressSchema);

export default Progress;
