
import mongoose from "mongoose";

const FranchiseLocationSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, "City name is required."],
      unique: true,
      trim: true,
    },

    franchiseCount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.FranchiseLocation ||
  mongoose.model("FranchiseLocation", FranchiseLocationSchema);
