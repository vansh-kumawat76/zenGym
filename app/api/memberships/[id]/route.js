
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MembershipPlan from "@/models/MembershipPlan";
import { requirePermission } from "@/lib/auth";
import { success } from "zod";

export async function GET(request, context) {
  try {
    await connectDB();
    const access = await requirePermission("memberships.view");

    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message,
      },
      {status : access.status}
    )
    }

    const { id } = await context.params;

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
    console.error("Get membership plan by ID error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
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

 
export async function PUT(request, context) {
  try {
    await connectDB();
   const access = await requirePermission("memberships.update");

   if(!access.authorized) {
    return NextResponse.json({
      success : false,
      message : access.message,
    },
    {status : access.status}
  );
   }

    const { id } = await context.params;

    const { name, durationInDays, price, description, features, isActive } =
      await request.json();

    const updatedPlan = await MembershipPlan.findByIdAndUpdate(
      id,
      {
        name,
        durationInDays,
        price,
        description,
        features,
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

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
        },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "A membership plan with this name already exists.",
        },
        { status: 409 }
      );
    }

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


export async function DELETE(request, context) {
  try {
    await connectDB();
    const access = await requirePermission("memberships.delete");

    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message,
      },
      {status : access.status}
    )
    }

    const { id } = await context.params;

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

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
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
