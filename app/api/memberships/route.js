
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MembershipPlan from "@/models/MembershipPlan";
import { requirePermission } from "@/lib/auth";
import { success } from "zod";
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
    const { name, durationInDays, price, description, features } =
      await request.json();

    const membershipPlan = await MembershipPlan.create({
      name,
      durationInDays,
      price,
      description,
      features,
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

export async function GET() {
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
    const membershipPlans = await MembershipPlan.find()
      .sort({ createdAt: -1 });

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
