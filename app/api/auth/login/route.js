
import User from "@/models/User";
import connectDB from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(request) {
  try {
    await connectDB();

    console.log("LOGIN API HIT");

    const { email, password, portal } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide email and password.",
        },
        { status: 400 }
      );
    }

    if (!["dashboard", "frontend"].includes(portal)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid login portal.",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    console.log("LOGIN EMAIL:", normalizedEmail);

    const existUser = await User.findOne({
      email: normalizedEmail,
    }).select("+passwordHash");
   
    console.log("USER COLLECTION:", User.collection.name);
console.log("TOTAL USERS:", await User.countDocuments());
console.log(
  "ADMIN USERS:",
  await User.countDocuments({ role: "admin" })
);
    console.log("USER FOUND:", Boolean(existUser));
    console.log("USER ROLE:", existUser?.role);
    console.log("HASH EXISTS:", Boolean(existUser?.passwordHash));

    if (!existUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const allowedRoles =
      portal === "dashboard" ? ["admin", "trainer"] : ["member"];

    if (!allowedRoles.includes(existUser.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not allowed to login through this portal.",
        },
        { status: 403 }
      );
    }

    console.log("Admin login debug:", {
      role: existUser.role,
      hashExists: Boolean(existUser.passwordHash),
      hashLength: existUser.passwordHash?.length,
      hashPrefix: existUser.passwordHash?.slice(0, 7),
    });

    const isPasswordValid = await bcrypt.compare(
      password,
      existUser.passwordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      {
        userId: existUser._id,
        role: existUser.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful.",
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
    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
