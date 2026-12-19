
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import WorkoutPlan from "@/models/WorkoutPlan";
import Member from "@/models/Member";
import { requirePermission, getCurrentUser } from "@/lib/auth";
import {
  getPaginationParams,
  getPaginationMeta,
} from "@/lib/pagination";

export async function GET(request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required. Please login.",
        },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const { page, limit, skip } =
      getPaginationParams(searchParams);

    const search = searchParams.get("search")?.trim() || "";

    let filter = {};

    // Member can only see assigned active workout plans
    if (user.role === "member") {
      const member = await Member.findOne({
        userId: user.userId,
      }).select("_id");

      if (!member) {
        return NextResponse.json(
          {
            success: false,
            message: "Member profile not found.",
          },
          { status: 404 }
        );
      }

      filter = {
        assignedMembers: member._id,
        isActive: true,
      };
    } else {
      // Admin and trainer permission check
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

      if (!["admin", "trainer"].includes(user.role)) {
        return NextResponse.json(
          {
            success: false,
            message: "You are not allowed to access workout plans.",
          },
          { status: 403 }
        );
      }
    }

    // Server-side search
    const queryFilter = search
      ? {
          $and: [
            filter,
            {
              $or: [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { goal: { $regex: search, $options: "i" } },
                { difficulty: { $regex: search, $options: "i" } },
              ],
            },
          ],
        }
      : filter;

    const [workoutPlans, totalRecords] = await Promise.all([
      WorkoutPlan.find(queryFilter)
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      WorkoutPlan.countDocuments(queryFilter),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Workout plans retrieved successfully.",
        data: workoutPlans,
        pagination: getPaginationMeta(
          page,
          limit,
          totalRecords
        ),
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

// POST: Create a workout plan and assign members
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

    if (!["admin", "trainer"].includes(access.user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not allowed to create workout plans.",
        },
        { status: 403 }
      );
    }

    const {
      name,
      description,
      goal,
      difficulty,
      durationInWeeks,
      exercises,
      assignedMembers = [],
    } = await request.json();

    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid workout plan name." },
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
        { success: false, message: "Please provide a valid workout goal." },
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
        { success: false, message: "Please provide a valid difficulty level." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(durationInWeeks) || durationInWeeks < 1) {
      return NextResponse.json(
        { success: false, message: "Duration must be a positive number of weeks." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(exercises) ||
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
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid workout exercises." },
        { status: 400 }
      );
    }

    if (description !== undefined && typeof description !== "string") {
      return NextResponse.json(
        { success: false, message: "Description must be a string." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(assignedMembers) ||
      !assignedMembers.every((id) => mongoose.isValidObjectId(id))
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid member IDs." },
        { status: 400 }
      );
    }

    const uniqueMemberIds = [...new Set(assignedMembers.map(String))];

    if (uniqueMemberIds.length > 0) {
      const validMembers = await Member.countDocuments({
        _id: { $in: uniqueMemberIds },
      });

      if (validMembers !== uniqueMemberIds.length) {
        return NextResponse.json(
          { success: false, message: "One or more selected members were not found." },
          { status: 400 }
        );
      }
    }

    const userId = access.user.userId;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return NextResponse.json(
        { success: false, message: "Unable to identify the current user." },
        { status: 401 }
      );
    }

    const workoutPlan = await WorkoutPlan.create({
      name: name.trim(),
      description: description?.trim() || "",
      goal,
      difficulty: difficulty || "beginner",
      durationInWeeks,
      exercises,
      assignedMembers: uniqueMemberIds,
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
