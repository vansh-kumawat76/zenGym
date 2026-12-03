import connectDB from "@/lib/db";
import Member from "@/models/Member";
import User from "@/models/User";
import MembershipPlan from "@/models/MembershipPlan";
import { NextResponse } from "next/server";
import {requirePermission} from "@/lib/auth";

export async function POST(request) {
  try {
 await connectDB();
    const access = await requirePermission("members.create");
    if(!access.authorized) {
      return NextResponse.json(
        {
          success : false,
          message : access.message,
        },
        {status : access.status}
      )
    }
   
     
    // Get member details from request body
    const {
      userId,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      membershipPlanId,
      membershipStartDate,
      membershipEndDate,
      membershipStatus,
    } = await request.json();

    // Check required fields
    if (!userId || !membershipPlanId) {
      return NextResponse.json(
        {
          success: false,
          message: "User ID and Membership Plan ID are required.",
        },
        { status: 400 }
      );
    }

    // Check whether user exists
    const existingUser = await User.findById(userId);

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    // Check whether user is already a member
    const existingMember = await Member.findOne({ userId });

    if (existingMember) {
      return NextResponse.json(
        {
          success: false,
          message: "This user is already registered as a member.",
        },
        { status: 409 }
      );
    }

    // Check whether membership plan exists and is active
    const membershipPlan = await MembershipPlan.findOne({
      _id: membershipPlanId,
      isActive: true,
    });

    if (!membershipPlan) {
      return NextResponse.json(
        {
          success: false,
          message: "Active membership plan not found.",
        },
        { status: 404 }
      );
    }

    // Create new member
    const createMember = await Member.create({
      userId,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      membershipPlanId,
      membershipStartDate,
      membershipEndDate,
      membershipStatus,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Member has been created successfully.",
        data: createMember,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create member error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid User ID or Membership Plan ID.",
        },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "This user is already registered as a member.",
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

    const access = await requirePermission("members.view");
    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message,
      },
      {status : access.status}
    )
    }

    const members = await Member.find()
      .populate("userId", "name email phone")
      .populate("membershipPlanId", "name durationInDays price")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Members retrieved successfully.",
        data: members,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get all members error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
