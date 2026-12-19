
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { requirePermission } from "@/lib/auth";
import {
  getPaginationParams,
  getPaginationMeta,
} from "@/lib/pagination";
import { isDisposable } from "@/lib/validations/disposableEmail";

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

    const {
      name,
      email,
      phone,
      password,
      fitnessMetrics,
      role = "member",
    } = await request.json();

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required fields.",
        },
        { status: 400 }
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

    if (access.user.role !== "admin" && role !== "member") {
      return NextResponse.json(
        {
          success: false,
          message: "Only Admin can assign Admin or Trainer roles.",
        },
        { status: 403 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // BLOCK DISPOSABLE EMAILS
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
      name: name.trim(),
      email: normalizedEmail,
      phone,
      passwordHash: hashPassword,
      role,
      fitnessMetrics,
    });

    return NextResponse.json(
      {
        success: true,
        message: "User account created successfully.",
        data: {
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



export async function GET(request) {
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

    const searchParams = new URL(request.url).searchParams;

    const { page, limit, skip } =
      getPaginationParams(searchParams);

    const search = searchParams.get("search")?.trim() || "";

    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const [users, totalRecords] = await Promise.all([
      User.find(filter)
        .select("-passwordHash")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      User.countDocuments(filter),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Users retrieved successfully.",
        data: users,
        pagination: getPaginationMeta(
          page,
          limit,
          totalRecords
        ),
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

