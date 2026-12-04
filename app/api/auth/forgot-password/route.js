
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import forgotPasswordSchema from "@/lib/validations/forgotSchema";
import { randomInt, createHmac } from "node:crypto";
import PasswordReset from "@/models/PasswordReset";
import sendEmail from "@/lib/sendEmail";

export async function POST(request) {
  try {
    // 1. Receive request body
    const body = await request.json();

    // 2. Validate request using Zod
    const validation = forgotPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
        },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    // 3. Connect to database
    await connectDB();

    // 4. Find user
    const user = await User.findOne({ email });

    const message =
      "If an account exists with this email, a password reset OTP will be sent.";

    // 5. Generic response if user does not exist
    if (!user) {
      return NextResponse.json(
        {
          success: true,
          message,
        },
        { status: 200 }
      );
    }

    // 6. Check OTP secret
    if (!process.env.OTP_SECRET) {
      throw new Error("OTP_SECRET is not configured.");
    }

    // 7. Check existing OTP request
    const existingReset = await PasswordReset.findOne({ email });

    // 8. Apply 60-second cooldown
    if (
      existingReset &&
      Date.now() - existingReset.updatedAt.getTime() < 60 * 1000
    ) {
      return NextResponse.json(
        {
          success: true,
          message,
        },
        { status: 200 }
      );
    }

    // 9. Generate secure 6-digit OTP
    const otp = randomInt(100000, 1000000).toString();

    // 10. Hash OTP using HMAC
    const otpHash = createHmac("sha256", process.env.OTP_SECRET)
      .update(otp)
      .digest("hex");

    // 11. Set OTP expiry to 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // 12. Send OTP email
    await sendEmail({
      to: email,
      subject: "ZenGym - Password Reset OTP",
      text: `Your password reset OTP is ${otp}. It is valid for 5 minutes.`,
      html: `
        <h2>ZenGym Password Reset</h2>
        <p>Your password reset OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    });

    // 13. Save OTP hash after successful email sending
    await PasswordReset.findOneAndUpdate(
      { email },
      {
        otpHash,
        expiresAt,
        attempts: 0,
        verified: false,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    // 14. Send success response
    return NextResponse.json(
      {
        success: true,
        message,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Forgot password error:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your request. Please try again later.",
      },
      { status: 500 }
    );
  }
}
