
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import DietPlan from "@/models/DietPlan";

// GET - Single Diet Plan
export async function GET(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("dietPlans.view");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid diet plan ID." },
        { status: 400 }
      );
    }

    const dietPlan = await DietPlan.findById(id).populate(
      "createdBy",
      "name email"
    );

    if (!dietPlan) {
      return NextResponse.json(
        { success: false, message: "Diet plan not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Diet plan fetched successfully.",
        data: dietPlan,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get diet plan error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch diet plan." },
      { status: 500 }
    );
  }
}

// PUT - Update Diet Plan
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("dietPlans.update");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid diet plan ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "name",
      "description",
      "goal",
      "dietaryPreference",
      "durationInWeeks",
      "dailyCalories",
      "meals",
      "isActive",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided for update." },
        { status: 400 }
      );
    }

    if (
      updateData.name !== undefined &&
      (typeof updateData.name !== "string" || !updateData.name.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid diet plan name." },
        { status: 400 }
      );
    }

    if (
      updateData.goal !== undefined &&
      !["weight-loss", "muscle-gain", "general-fitness"].includes(
        updateData.goal
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid diet plan goal." },
        { status: 400 }
      );
    }

    if (
      updateData.dietaryPreference !== undefined &&
      !["vegetarian", "non-vegetarian", "vegan"].includes(
        updateData.dietaryPreference
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid dietary preference." },
        { status: 400 }
      );
    }

    if (
      updateData.durationInWeeks !== undefined &&
      (!Number.isInteger(Number(updateData.durationInWeeks)) ||
        Number(updateData.durationInWeeks) < 1)
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid duration." },
        { status: 400 }
      );
    }

    if (
      updateData.dailyCalories !== undefined &&
      (!Number.isFinite(Number(updateData.dailyCalories)) ||
        Number(updateData.dailyCalories) < 1)
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid daily calories." },
        { status: 400 }
      );
    }

    if (
      updateData.meals !== undefined &&
      !Array.isArray(updateData.meals)
    ) {
      return NextResponse.json(
        { success: false, message: "Meals must be provided as an array." },
        { status: 400 }
      );
    }

    if (updateData.name !== undefined) {
      updateData.name = updateData.name.trim();
    }

    if (updateData.durationInWeeks !== undefined) {
      updateData.durationInWeeks = Number(updateData.durationInWeeks);
    }

    if (updateData.dailyCalories !== undefined) {
      updateData.dailyCalories = Number(updateData.dailyCalories);
    }

    const dietPlan = await DietPlan.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "name email");

    if (!dietPlan) {
      return NextResponse.json(
        { success: false, message: "Diet plan not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Diet plan updated successfully.",
        data: dietPlan,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update diet plan error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update diet plan." },
      { status: 500 }
    );
  }
}

// DELETE - Delete Diet Plan
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("dietPlans.delete");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid diet plan ID." },
        { status: 400 }
      );
    }

    const dietPlan = await DietPlan.findByIdAndDelete(id);

    if (!dietPlan) {
      return NextResponse.json(
        { success: false, message: "Diet plan not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Diet plan deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete diet plan error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete diet plan." },
      { status: 500 }
    );
  }
}
