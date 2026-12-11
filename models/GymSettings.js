import mongoose from "mongoose";

const gymSettingsSchema = new mongoose.Schema(
  {
    gymName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const GymSettings =
  mongoose.models.GymSettings ||
  mongoose.model("GymSettings", gymSettingsSchema);

export default GymSettings;