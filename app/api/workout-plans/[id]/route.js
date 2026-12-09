
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import WorkoutPlan from "@/models/WorkoutPlan";
import { requirePermission } from "@/lib/auth";

// GET: Fetch a single workout plan
export async function GET(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("workoutPlans.view");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid workout plan ID." },
        { status: 400 }
      );
    }

    const workoutPlan = await WorkoutPlan.findById(id)
      .populate("createdBy", "name email");

    if (!workoutPlan) {
      return NextResponse.json(
        { success: false, message: "Workout plan not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Workout plan retrieved successfully.",
      data: workoutPlan,
    });
  } catch (error) {
    console.error("Get workout plan error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update a workout plan
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("workoutPlans.update");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid workout plan ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const {
      name,
      description,
      goal,
      difficulty,
      durationInWeeks,
      exercises,
      isActive,
    } = body;

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return NextResponse.json(
          { success: false, message: "Please provide a valid workout plan name." },
          { status: 400 }
        );
      }
      updateData.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return NextResponse.json(
          { success: false, message: "Description must be a string." },
          { status: 400 }
        );
      }
      updateData.description = description.trim();
    }

    if (goal !== undefined) {
      const allowedGoals = [
        "weight-loss",
        "muscle-gain",
        "general-fitness",
      ];

      if (!allowedGoals.includes(goal)) {
        return NextResponse.json(
          { success: false, message: "Please provide a valid workout goal." },
          { status: 400 }
        );
      }
      updateData.goal = goal;
    }

    if (difficulty !== undefined) {
      const allowedDifficulties = [
        "beginner",
        "intermediate",
        "advanced",
      ];

      if (!allowedDifficulties.includes(difficulty)) {
        return NextResponse.json(
          { success: false, message: "Please provide a valid difficulty level." },
          { status: 400 }
        );
      }
      updateData.difficulty = difficulty;
    }

    if (durationInWeeks !== undefined) {
      if (
        !Number.isInteger(durationInWeeks) ||
        durationInWeeks < 1
      ) {
        return NextResponse.json(
          { success: false, message: "Duration must be a positive number of weeks." },
          { status: 400 }
        );
      }
      updateData.durationInWeeks = durationInWeeks;
    }

    if (exercises !== undefined) {
      const validExercises =
        Array.isArray(exercises) &&
        exercises.every(
          (exercise) =>
            exercise &&
            typeof exercise.name === "string" &&
            exercise.name.trim() &&
            Number.isInteger(exercise.sets) &&
            exercise.sets >= 1 &&
            Number.isInteger(exercise.reps) &&
            exercise.reps >= 1 &&
            (exercise.restInSeconds === undefined ||
              (Number.isInteger(exercise.restInSeconds) &&
                exercise.restInSeconds >= 0)) &&
            (exercise.notes === undefined ||
              typeof exercise.notes === "string")
        );

      if (!validExercises) {
        return NextResponse.json(
          { success: false, message: "Please provide valid workout exercises." },
          { status: 400 }
        );
      }

      updateData.exercises = exercises;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "isActive must be a boolean value." },
          { status: 400 }
        );
      }
      updateData.isActive = isActive;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "Please provide at least one field to update." },
        { status: 400 }
      );
    }

    const workoutPlan = await WorkoutPlan.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate("createdBy", "name email");

    if (!workoutPlan) {
      return NextResponse.json(
        { success: false, message: "Workout plan not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Workout plan updated successfully.",
      data: workoutPlan,
    });
  } catch (error) {
    console.error("Update workout plan error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Delete a workout plan
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("workoutPlans.delete");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid workout plan ID." },
        { status: 400 }
      );
    }

    const workoutPlan = await WorkoutPlan.findByIdAndDelete(id);

    if (!workoutPlan) {
      return NextResponse.json(
        { success: false, message: "Workout plan not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Workout plan deleted successfully.",
    });
  } catch (error) {
    console.error("Delete workout plan error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
