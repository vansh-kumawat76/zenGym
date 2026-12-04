import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import PasswordReset from "@/models/PasswordReset";
import verifyOtpSchema from "@/lib/validations/verifyOtpSchema";
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

export async function POST(request) {
  try {
    const body = await request.json();
      const validation = verifyOtpSchema.safeParse(body);

if (!validation.success) {
  return NextResponse.json(
    {
      success: false,
      message: validation.error.issues[0].message,
    },
    { status: 400 }
  );
}

const { email, otp } = validation.data;

await connectDB();

if (!process.env.OTP_SECRET) {
  throw new Error("OTP_SECRET is not configured.");
}

const resetRecord = await PasswordReset.findOne({ email });

if (!resetRecord) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid or expired OTP.",
    },
    { status: 400 }
  );
}

if (resetRecord.verified) {
  return NextResponse.json(
    {
      success: false,
      message: "OTP has already been verified. Please request a new OTP.",
    },
    { status: 400 }
  );
}

if (resetRecord.expiresAt <= new Date()) {
  await PasswordReset.deleteOne({ email });

  return NextResponse.json(
    {
      success: false,
      message: "OTP has expired. Please request a new OTP.",
    },
    { status: 400 }
  );
}
if (resetRecord.attempts >= 5) {
  await PasswordReset.deleteOne({ email });

  return NextResponse.json(
    {
      success: false,
      message: "Too many incorrect attempts. Please request a new OTP.",
    },
    { status: 429 }
  );
}
const expectedHash = createHmac("sha256", process.env.OTP_SECRET)
  .update(otp)
  .digest("hex");

const storedHashBuffer = Buffer.from(resetRecord.otpHash, "hex");
const expectedHashBuffer = Buffer.from(expectedHash, "hex");

const isValidOtp =
  storedHashBuffer.length === expectedHashBuffer.length &&
  timingSafeEqual(storedHashBuffer, expectedHashBuffer);

  if (!isValidOtp) {
  const updatedRecord = await PasswordReset.findOneAndUpdate(
    { email },
    { $inc: { attempts: 1 } },
    { new: true }
  );

  if (updatedRecord && updatedRecord.attempts >= 5) {
    await PasswordReset.deleteOne({ email });
  }

  return NextResponse.json(
    {
      success: false,
      message: "Invalid OTP. Please check and try again.",
    },
    { status: 400 }
  );
}

const resetToken = randomBytes(32).toString("hex");

const resetTokenHash = createHmac("sha256", process.env.OTP_SECRET)
  .update(resetToken)
  .digest("hex");

const resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

resetRecord.verified = true;
resetRecord.resetTokenHash = resetTokenHash;
resetRecord.resetTokenExpiresAt = resetTokenExpiresAt;
resetRecord.attempts = 0;
resetRecord.deleteAt = new Date(Date.now() + 20 * 60 * 1000);
await resetRecord.save();

return NextResponse.json(
  {
    success: true,
    message: "OTP verified successfully.",
    resetToken,
  },
  { status: 200 }
);

  } catch (error) {
    console.error("Verify OTP error:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify OTP. Please try again later.",
      },
      { status: 500 }
    );
  }
}