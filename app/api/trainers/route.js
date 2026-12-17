
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Trainer from "@/models/Trainer";
import { requirePermission } from "@/lib/auth";
import { isDisposable } from "@/lib/validations/disposableEmail";
import {
  getPaginationParams,
  getPaginationMeta,
} from "@/lib/pagination";

// GET: All Trainers with Pagination
export async function GET(request) {
  try {
    await connectDB();

    const access = await requirePermission("trainers.view");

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

    const [trainers, totalRecords] = await Promise.all([
      Trainer.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Trainer.countDocuments(),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Trainers fetched successfully",
        data: trainers,
        pagination: getPaginationMeta(
          page,
          limit,
          totalRecords
        ),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get trainers error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch trainers",
      },
      { status: 500 }
    );
  }
}

// POST: Create Trainer
export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("trainers.create");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const body = await request.json();

    const {
      name,
      email,
      phone,
      specialization,
      experience,
      salary,
    } = body;

    if (
      !name ||
      !email ||
      !phone ||
      !specialization ||
      experience === undefined
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required trainer details",
        },
        { status: 400 }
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

    const existingTrainer = await Trainer.findOne({
      email: normalizedEmail,
    });

    if (existingTrainer) {
      return NextResponse.json(
        {
          success: false,
          message: "Trainer with this email already exists",
        },
        { status: 409 }
      );
    }

    const trainer = await Trainer.create({
      name,
      email: normalizedEmail,
      phone,
      specialization,
      experience,
      salary,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Trainer created successfully",
        data: trainer,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create trainer error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create trainer",
      },
      { status: 500 }
    );
  }
}
