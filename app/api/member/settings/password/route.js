
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function PATCH(request) {
  try {
    await connectDB();

    const auth = await getCurrentUser();

    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    if (auth.role !== "member") {
      return NextResponse.json(
        { success: false, message: "Only members can change passwords here." },
        { status: 403 }
      );
    }

    const { currentPassword, newPassword, confirmPassword } =
      await request.json();

    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { success: false, message: "All password fields are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "New password and confirm password do not match." },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { success: false, message: "New password must be different from current password." },
        { status: 400 }
      );
    }

    const user = await User.findById(auth.userId).select("+passwordHash");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User account not found." },
        { status: 404 }
      );
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Password changed successfully."
    });
  } catch (error) {
    console.error("Member password change error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to change password. Please try again." },
      { status: 500 }
    );
  }
}
