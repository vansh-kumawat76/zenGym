
import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    sets: {
      type: Number,
      required: true,
      min: 1,
    },

    reps: {
      type: Number,
      required: true,
      min: 1,
    },

    restInSeconds: {
      type: Number,
      default: 60,
      min: 0,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: true }
);

const workoutPlanSchema = new mongoose.Schema(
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

    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },

    durationInWeeks: {
      type: Number,
      required: true,
      min: 1,
    },

    exercises: {
      type: [exerciseSchema],
      default: [],
    },
assignedMembers: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Member",
  },
],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const WorkoutPlan =
  mongoose.models.WorkoutPlan ||
  mongoose.model("WorkoutPlan", workoutPlanSchema);

export default WorkoutPlan;
