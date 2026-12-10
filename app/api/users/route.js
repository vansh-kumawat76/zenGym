
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { requirePermission } from "@/lib/auth";

// CREATE USER
export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("users.create");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const { name, email, phone, password, fitnessMetrics } =
      await request.json();

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required fields.",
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
          message: "An account with this email address already exists.",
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
      fitnessMetrics,
    });

    return NextResponse.json(
      {
        success: true,
        message: "User account created successfully.",
        user: {
          _id: createUser._id,
          name: createUser.name,
          email: createUser.email,
          phone: createUser.phone,
          role: createUser.role,
          fitnessMetrics: createUser.fitnessMetrics,
          createdAt: createUser.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create user error:", error);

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

// GET ALL USERS
export async function GET() {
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

    const users = await User.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Users retrieved successfully.",
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get all users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
