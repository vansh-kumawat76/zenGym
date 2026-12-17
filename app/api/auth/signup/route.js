
import User from "@/models/User";
import connectDB from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import signupSchema from "@/lib/validations/signupSchema";
import Member from "@/models/Member";
import { isDisposable } from "@/lib/validations/disposableEmail";

export async function POST(request) {
  try {
    const body = await request.json();

    // Separate CAPTCHA token from signup data
    const { captchaToken, ...signupData } = body;

    // Validate signup fields
    const validation = signupSchema.safeParse(signupData);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your signup details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // CAPTCHA token is required
    if (!captchaToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete the CAPTCHA verification.",
        },
        { status: 400 }
      );
    }

    // Check server-side secret key
    const secretKey = process.env.TURNSTILE_SECRET_KEY;

    if (!secretKey) {
      console.error("Turnstile secret key is not configured.");

      return NextResponse.json(
        {
          success: false,
          message: "CAPTCHA verification is currently unavailable.",
        },
        { status: 500 }
      );
    }

    // Verify CAPTCHA with Cloudflare
    const captchaResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret: secretKey,
          response: captchaToken,
        }),
      }
    );

    const captchaResult = await captchaResponse.json();

    if (!captchaResponse.ok || !captchaResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "CAPTCHA verification failed. Please try again.",
        },
        { status: 400 }
      );
    }

    // Connect database after CAPTCHA verification
    await connectDB();

    const { name, email, phone, password } = validation.data;

    // Block disposable email addresses
    if (isDisposable(email)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Temporary or disposable email addresses are not allowed. Please use your personal email address.",
          errors: {
            email: [
              "Disposable email addresses are not allowed.",
            ],
          },
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const createUser = await User.create({
      name,
      email: normalizedEmail,
      phone,
      passwordHash: hashPassword,
      role: "member",
    });

    await Member.create({
      userId: createUser._id,
      membershipStatus: "pending",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Signup has been created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
