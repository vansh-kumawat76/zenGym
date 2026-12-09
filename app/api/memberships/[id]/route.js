
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import MembershipPlan from "@/models/MembershipPlan";
import Member from "@/models/Member";
import { requirePermission } from "@/lib/auth";
import Payment from "@/models/Payment";
// GET: Retrieve membership plan by ID
export async function GET(request, context) {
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

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
        },
        { status: 400 }
      );
    }

    const membershipPlan = await MembershipPlan.findById(id);

    if (!membershipPlan) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Membership plan retrieved successfully.",
        data: membershipPlan,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get membership plan error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update membership plan
export async function PUT(request, context) {
  try {
    await connectDB();

    const access = await requirePermission("memberships.update");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
        },
        { status: 400 }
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
    if (
      !Number.isInteger(durationInDays) ||
      durationInDays < 1
    ) {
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
    if (typeof isActive !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid plan status.",
        },
        { status: 400 }
      );
    }

    const updatedPlan = await MembershipPlan.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        durationInDays,
        price,
        description: description?.trim() || "",
        features:
          features?.map((feature) => feature.trim()).filter(Boolean) || [],
        isActive,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedPlan) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Membership plan updated successfully.",
        data: updatedPlan,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update membership plan error:", error);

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

// DELETE: Delete membership plan
export async function DELETE(request, context) {
  try {
    await connectDB();

    const access = await requirePermission("memberships.delete");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
        },
        { status: 400 }
      );
    }

    const membershipPlan = await MembershipPlan.findById(id);

    if (!membershipPlan) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan not found.",
        },
        { status: 404 }
      );
    }

    // Prevent deletion if plan is assigned to a member
    const assignedMember = await Member.findOne({
      membershipPlanId: id,
    });

    if (assignedMember) {
      return NextResponse.json(
        {
          success: false,
          message: "This plan is assigned to members and cannot be deleted.",
        },
        { status: 409 }
      );
    }


    // Prevent deletion if plan has payment history
const existingPayment = await Payment.findOne({
  membershipPlanId: id,
});

if (existingPayment) {
  return NextResponse.json(
    {
      success: false,
      message: "This plan has payment history and cannot be deleted.",
    },
    { status: 409 }
  );
}

    const deletedPlan = await MembershipPlan.findByIdAndDelete(id);

    if (!deletedPlan) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Membership plan deleted successfully.",
        data: {
          id: deletedPlan._id,
          name: deletedPlan.name,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete membership plan error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
