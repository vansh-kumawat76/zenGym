import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import {requirePermission} from "@/lib/auth";
export async function GET(request, context) {
  try {
    await connectDB();

    const access = await requirePermission("users.view");
    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message,
      },
      {status : access.status}
    )
    }

    // Get user ID from dynamic route params
    const { id } = await context.params;

    const user = await User.findById(id).select("-passwordHash");

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "User retrieved successfully.",
        data: user,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get user by ID error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID.",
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


// UPDATE USER
export async function PUT(request, context) {
  try {
    await connectDB();
      const access = await requirePermission("users.update");
      if(!access.authorized) {
        return NextResponse.json({
          success : false,
          message : access.message,
        },
        {status : access.status}
      )
      }
    const { id } = await context.params;

    const { name, email, phone, fitnessMetrics } =
      await request.json();

    const normalizedEmail = email?.trim().toLowerCase();

    const updatedUser = await User.findOneAndUpdate(
      { _id: id },
      {
        name,
        email: normalizedEmail,
        phone,
        fitnessMetrics,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-passwordHash");

    if (!updatedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "No user found with the provided ID.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "User details updated successfully.",
        user: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
          fitnessMetrics: updatedUser.fitnessMetrics,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.log("Update user error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "The provided user ID is invalid.",
        },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email address already exists.",
        },
        { status: 409 }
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


 // DELETE USER
export async function DELETE(request, context) {
  try {
    await connectDB();
   const access = await requirePermission("users.delete");
   if(!access.authorized) {
    return NextResponse.json({
      success : false,
      message : access.message
    },
    {status : access.status}
  )
   }
    const { id } = await context.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "No user found with the provided ID.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "User deleted successfully.",
        userId: deletedUser._id,
      },
      { status: 200 }
    );

  } catch (error) {
    console.log("Delete user error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "The provided user ID is invalid.",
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
