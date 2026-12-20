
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
    latitude : {
      type : Number,
      required : [true, "Latitude is required."],
      min : -90,
      max : 90
    },
    longitude : {
      type : Number,
      required : [true, "Longitude is required."],
      min : -180,
      max : 180
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.FranchiseLocation ||
  mongoose.model("FranchiseLocation", FranchiseLocationSchema);
