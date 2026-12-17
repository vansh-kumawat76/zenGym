
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requirePermission } from "@/lib/auth";
import { isDisposable } from "@/lib/validations/disposableEmail";
// GET USER BY ID
export async function GET(request, context) {
  try {
    await connectDB();

    const access = await requirePermission("users.view");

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

    const { name, email, phone, fitnessMetrics, role } =
      await request.json();

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name.trim();
    }

   if (email !== undefined) {
  const normalizedEmail = email.trim().toLowerCase();

  if (isDisposable(normalizedEmail)) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Temporary or disposable email addresses are not allowed. Please use your personal email address.",
        errors: {
          email: ["Disposable email addresses are not allowed."],
        },
      },
      { status: 400 }
    );
  }

  updateData.email = normalizedEmail;
}
    if (phone !== undefined) {
      updateData.phone = phone;
    }

    if (fitnessMetrics !== undefined) {
      updateData.fitnessMetrics = fitnessMetrics;
    }

    // Role assignment is restricted to Admin
    if (role !== undefined) {
      if (access.user.role !== "admin") {
        return NextResponse.json(
          {
            success: false,
            message: "Only Admin can assign or change user roles.",
          },
          { status: 403 }
        );
      }

      const allowedRoles = ["admin", "trainer", "member"];

      if (!allowedRoles.includes(role)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid user role.",
          },
          { status: 400 }
        );
      }

      // Prevent Admin from accidentally changing their own role
      if (access.user.userId === id) {
        return NextResponse.json(
          {
            success: false,
            message: "You cannot change your own role.",
          },
          { status: 403 }
        );
      }

      updateData.role = role;
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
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
        data: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update user error:", error);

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
    console.error("Delete user error:", error);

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
