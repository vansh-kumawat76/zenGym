
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/db";
import Member from "@/models/Member";
import MembershipPlan from "@/models/MembershipPlan";
import { requirePermission } from "@/lib/auth";

// GET: Retrieve member by ID
export async function GET(request, context) {
  try {
    await connectDB();

    const access = await requirePermission("members.view");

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

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update member
export async function PUT(request, context) {
  try {
    await connectDB();

    const access = await requirePermission("members.update");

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
          message: "Invalid member ID.",
        },
        { status: 400 }
      );
    }

    const member = await Member.findById(id);

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found.",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const {
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      membershipPlanId,
      membershipStartDate,
      membershipEndDate,
      membershipStatus,
    } = body;

    const updateData = {};

    // Validate date of birth
    if (dateOfBirth !== undefined) {
      const dob = new Date(dateOfBirth);

      if (!dateOfBirth || Number.isNaN(dob.getTime())) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide a valid date of birth.",
          },
          { status: 400 }
        );
      }

      updateData.dateOfBirth = dob;
    }

    // Validate gender
    if (gender !== undefined) {
      if (!["male", "female", "other"].includes(gender)) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide a valid gender.",
          },
          { status: 400 }
        );
      }

      updateData.gender = gender;
    }

    // Validate address
    if (address !== undefined) {
      if (typeof address !== "string") {
        return NextResponse.json(
          {
            success: false,
            message: "Address must be a string.",
          },
          { status: 400 }
        );
      }

      updateData.address = address.trim();
    }

    // Validate emergency contact
    if (emergencyContact !== undefined) {
      if (
        emergencyContact === null ||
        typeof emergencyContact !== "object" ||
        Array.isArray(emergencyContact)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide valid emergency contact details.",
          },
          { status: 400 }
        );
      }

      updateData.emergencyContact = emergencyContact;
    }

    // Validate membership plan
    if (membershipPlanId !== undefined) {
      if (!mongoose.isValidObjectId(membershipPlanId)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid membership plan ID.",
          },
          { status: 400 }
        );
      }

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

      updateData.membershipPlanId = membershipPlanId;
    }

    // Validate membership dates
    const startDate =
      membershipStartDate !== undefined
        ? new Date(membershipStartDate)
        : member.membershipStartDate;

    const endDate =
      membershipEndDate !== undefined
        ? new Date(membershipEndDate)
        : member.membershipEndDate;

    if (
      membershipStartDate !== undefined ||
      membershipEndDate !== undefined
    ) {
      if (
        !startDate ||
        !endDate ||
        Number.isNaN(new Date(startDate).getTime()) ||
        Number.isNaN(new Date(endDate).getTime()) ||
        new Date(endDate) <= new Date(startDate)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide valid membership dates.",
          },
          { status: 400 }
        );
      }

      if (membershipStartDate !== undefined) {
        updateData.membershipStartDate = startDate;
      }

      if (membershipEndDate !== undefined) {
        updateData.membershipEndDate = endDate;
      }
    }

    // Validate membership status
    if (membershipStatus !== undefined) {
      const allowedStatuses = [
        "active",
        "expired",
        "paused",
        "cancelled",
      ];

      if (!allowedStatuses.includes(membershipStatus)) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide a valid membership status.",
          },
          { status: 400 }
        );
      }

      updateData.membershipStatus = membershipStatus;
    }

    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("userId", "name email phone")
      .populate("membershipPlanId", "name durationInDays price");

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

    if (
      error.name === "CastError" ||
      error.name === "ValidationError"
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

// DELETE: Delete member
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

    if (!mongoose.isValidObjectId(id)) {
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

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
