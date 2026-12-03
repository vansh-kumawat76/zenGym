
import connectDB from "@/lib/db";
import Member from "@/models/Member";
import { NextResponse } from "next/server";
import User from "@/models/User";
import mongoose from "mongoose";
import MembershipPlan from "@/models/MembershipPlan";
import { requirePermission } from "@/lib/auth";
import { success } from "zod";
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function GET(request, context) {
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

    const { id } = await context.params;

    if (!isValidId(id)) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid member ID.",
    },
    { status: 400 }
  );
}

    const member = await Member.findById(id)
      .populate("userId", "name email phone")
      .populate("membershipPlanId", "name durationInDays price");

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Member retrieved successfully.",
        data: member,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get member by ID error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid member ID.",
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
     const access = await requirePermission("members.update");

     if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message,
      },
      {status : access.status}
    )
     }

    const { id } = await context.params;
    if (!isValidId(id)) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid member ID.",
    },
    { status: 400 }
  );
}
    const {
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      membershipPlanId,
      membershipStartDate,
      membershipEndDate,
      membershipStatus,
    } = await request.json();

    const updatedMember = await Member.findByIdAndUpdate(
      id,
      {
        dateOfBirth,
        gender,
        address,
        emergencyContact,
        membershipPlanId,
        membershipStartDate,
        membershipEndDate,
        membershipStatus,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("userId", "name email phone")
      .populate("membershipPlanId", "name durationInDays price");

    if (!updatedMember) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Member updated successfully.",
        data: updatedMember,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Update member error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid member ID.",
        },
        { status: 400 }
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

    const access = await requirePermission("members.delete");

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
        if (!isValidId(id)) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid member ID.",
    },
    { status: 400 }
  );
}
    const deletedMember = await Member.findByIdAndDelete(id);

    if (!deletedMember) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Member deleted successfully.",
        data: {
          id: deletedMember._id,
          userId: deletedMember.userId,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Delete member error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid member ID.",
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
