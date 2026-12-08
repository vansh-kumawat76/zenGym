
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MembershipPlan from "@/models/MembershipPlan";
import { requirePermission } from "@/lib/auth";

export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("memberships.create");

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
      durationInDays,
      price,
      description,
      features,
      isActive,
    } = await request.json();

    // Validate plan name
    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid membership plan name.",
        },
        { status: 400 }
      );
    }

    // Validate duration
    if (!Number.isInteger(durationInDays) || durationInDays < 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Duration must be a positive integer.",
        },
        { status: 400 }
      );
    }

    // Validate price
    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid plan price.",
        },
        { status: 400 }
      );
    }

    // Validate description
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

    // Validate features
    if (
      features !== undefined &&
      (!Array.isArray(features) ||
        !features.every((feature) => typeof feature === "string"))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Features must be an array of strings.",
        },
        { status: 400 }
      );
    }

    // Validate status
    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Plan status must be true or false.",
        },
        { status: 400 }
      );
    }

    const membershipPlan = await MembershipPlan.create({
      name: name.trim(),
      durationInDays,
      price,
      description: description?.trim() || "",
      features: features?.map((feature) => feature.trim()).filter(Boolean) || [],
      isActive: isActive ?? true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Membership plan created successfully.",
        data: membershipPlan,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create membership plan error:", error);

    // Handle invalid JSON
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 }
      );
    }

    // Handle duplicate plan name
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "A membership plan with this name already exists.",
        },
        { status: 409 }
      );
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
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

export async function GET() {
  try {
    await connectDB();

    const access = await requirePermission("memberships.view");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const membershipPlans = await MembershipPlan.find().sort({
      createdAt: -1,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Membership plans retrieved successfully.",
        data: membershipPlans,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get membership plans error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
