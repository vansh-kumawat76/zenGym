
import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: String,
      required: true,
      trim: true,
    },
    calories: {
      type: Number,
      default: 0,
      min: 0,
    },
    protein: {
      type: Number,
      default: 0,
      min: 0,
    },
    carbs: {
      type: Number,
      default: 0,
      min: 0,
    },
    fats: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: true }
);

const mealSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    time: {
      type: String,
      trim: true,
      default: "",
    },
    foods: {
      type: [foodSchema],
      default: [],
    },
  },
  { _id: true }
);

const dietPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    goal: {
      type: String,
      enum: ["weight-loss", "muscle-gain", "general-fitness"],
      required: true,
    },
    dietaryPreference: {
      type: String,
      enum: ["vegetarian", "non-vegetarian", "vegan"],
      default: "vegetarian",
    },
    durationInWeeks: {
      type: Number,
      required: true,
      min: 1,
    },
    dailyCalories: {
      type: Number,
      required: true,
      min: 1,
    },
    meals: {
      type: [mealSchema],
      default: [],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedMembers: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Member",
  },
],

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const DietPlan =
  mongoose.models.DietPlan ||
  mongoose.model("DietPlan", dietPlanSchema);

export default DietPlan;
