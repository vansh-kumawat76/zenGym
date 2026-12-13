
import User from "@/models/User";
import connectDB from "@/lib/db";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
);

export async function POST(request) {
  try {
    await connectDB();

    const { credential } = await request.json();

    if (!credential) {
      return NextResponse.json(
        {
          success: false,
          message: "Google authentication token is required.",
        },
        { status: 400 }
      );
    }

    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      throw new Error("Google Client ID is not configured.");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    // Verify Google ID token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
      return NextResponse.json(
        {
          success: false,
          message: "Google account verification failed.",
        },
        { status: 401 }
      );
    }

    const normalizedEmail = payload.email.trim().toLowerCase();

    // Find existing ZenGym account
    const existUser = await User.findOne({
      email: normalizedEmail,
    });

    if (!existUser) {
      return NextResponse.json(
        {
          success: false,
          message: "No account found with this Google email. Please sign up first.",
        },
        { status: 404 }
      );
    }

    // Google login is only allowed for members
    if (existUser.role !== "member") {
      return NextResponse.json(
        {
          success: false,
          message: "You are not allowed to login through this portal.",
        },
        { status: 403 }
      );
    }

    // Generate existing ZenGym JWT
    const token = jwt.sign(
      {
        userId: existUser._id,
        role: existUser.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "30d",
      }
    );

    const response = NextResponse.json(
      {
        success: true,
        message: "Google login successful.",
        user: {
          id: existUser._id,
          name: existUser.name,
          email: existUser.email,
          role: existUser.role,
        },
      },
      { status: 200 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Google login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Google login failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
