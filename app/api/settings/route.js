
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import GymSettings from "@/models/GymSettings";
import { requirePermission } from "@/lib/auth";

// GET: Fetch gym settings
export async function GET() {
  try {
    await connectDB();

    const access = await requirePermission("settings.view");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const settings = await GymSettings.findOne();

    return NextResponse.json(
      {
        success: true,
        message: "Gym settings retrieved successfully.",
        data: settings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get gym settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update gym settings
export async function PUT(request) {
  try {
    await connectDB();

    const access = await requirePermission("settings.update");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const { gymName, email, phone } = await request.json();

    if (typeof gymName !== "string" || !gymName.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid gym name.",
        },
        { status: 400 }
      );
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid email address.",
        },
        { status: 400 }
      );
    }

    if (
      typeof phone !== "string" ||
      !/^\+?[0-9\s-]{10,16}$/.test(phone.trim())
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid phone number.",
        },
        { status: 400 }
      );
    }

    const settings = await GymSettings.findOneAndUpdate(
      {},
      {
        gymName: gymName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Gym settings updated successfully.",
        data: settings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update gym settings error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 }
      );
    }

    if (error.name === "ValidationError") {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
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
