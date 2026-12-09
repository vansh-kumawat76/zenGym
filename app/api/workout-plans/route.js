
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import WorkoutPlan from "@/models/WorkoutPlan";
import { requirePermission } from "@/lib/auth";

// GET: Fetch all workout plans
export async function GET() {
  try {
    await connectDB();

    const access = await requirePermission("workoutPlans.view");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const workoutPlans = await WorkoutPlan.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Workout plans retrieved successfully.",
        data: workoutPlans,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get workout plans error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}

// POST: Create a workout plan
export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("workoutPlans.create");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const {
      name,
      description,
      goal,
      difficulty,
      durationInWeeks,
      exercises,
    } = await request.json();

    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid workout plan name.",
        },
        { status: 400 }
      );
    }

    const allowedGoals = [
      "weight-loss",
      "muscle-gain",
      "general-fitness",
    ];

    if (!allowedGoals.includes(goal)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid workout goal.",
        },
        { status: 400 }
      );
    }

    const allowedDifficulties = [
      "beginner",
      "intermediate",
      "advanced",
    ];

    if (
      difficulty !== undefined &&
      !allowedDifficulties.includes(difficulty)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid difficulty level.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(durationInWeeks) ||
      durationInWeeks < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Duration must be a positive number of weeks.",
        },
        { status: 400 }
      );
    }

    if (
      exercises !== undefined &&
      (!Array.isArray(exercises) ||
        !exercises.every(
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
        ))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid workout exercises.",
        },
        { status: 400 }
      );
    }

    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Description must be a string.",
        },
        { status: 400 }
      );
    }

    const userId = access.user.userId;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to identify the current user.",
        },
        { status: 401 }
      );
    }

    const workoutPlan = await WorkoutPlan.create({
      name: name.trim(),
      description: description?.trim() || "",
      goal,
      difficulty: difficulty || "beginner",
      durationInWeeks,
      exercises: exercises || [],
      createdBy: userId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Workout plan created successfully.",
        data: workoutPlan,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create workout plan error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 }
      );
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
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
