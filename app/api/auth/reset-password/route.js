import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import PasswordReset from "@/models/PasswordReset";
import resetPasswordSchema from "@/lib/validations/resetSchema";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const body = await request.json();

    const validation = resetPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
        },
        { status: 400 },
      );
    }

    const { email, password, resetToken } = validation.data;

    await connectDB();

    if (!process.env.OTP_SECRET) {
      throw new Error("OTP_SECRET is not configured.");
    }

    const resetRecord = await PasswordReset.findOne({ email });

    if (
      !resetRecord ||
      !resetRecord.verified ||
      !resetRecord.resetTokenHash ||
      !resetRecord.resetTokenExpiresAt ||
      resetRecord.resetTokenExpiresAt <= new Date()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired reset token. Please verify OTP again.",
        },
        { status: 400 },
      );
    }
    const receivedTokenHash = createHmac("sha256", process.env.OTP_SECRET)
      .update(resetToken)
      .digest("hex");

    const storedTokenBuffer = Buffer.from(resetRecord.resetTokenHash, "hex");
    const receivedTokenBuffer = Buffer.from(receivedTokenHash, "hex");

    const isValidToken =
      storedTokenBuffer.length === receivedTokenBuffer.length &&
      timingSafeEqual(storedTokenBuffer, receivedTokenBuffer);

    if (!isValidToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired reset token.",
        },
        { status: 400 },
      );
    }
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid password reset request.",
        },
        { status: 400 },
      );
    }
     const hashedPassword = await bcrypt.hash(password, 12);

    const consumedToken = await PasswordReset.findOneAndDelete({
      _id: resetRecord._id,
      verified: true,
      resetTokenHash: receivedTokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
    });

    if (!consumedToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Reset token is invalid, expired, or already used.",
        },
        { status: 400 },
      );
    }
   
    user.passwordHash = hashedPassword;

    await user.save();

    return NextResponse.json(
      {
        success: true,
        message:
          "Password reset successfully. Please login with your new password.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Reset password error:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to reset password. Please try again later.",
      },
      { status: 500 },
    );
  }
}
