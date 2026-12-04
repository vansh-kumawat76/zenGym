
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Trainer from "@/models/Trainer";
import { requirePermission } from "@/lib/auth";
// GET: All Trainers
export async function GET() {
  try {
    await connectDB();

    const access = await requirePermission("trainers.view");
    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message
      },
      {status : access.status}
    )
    }

    const trainers = await Trainer.find().sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      message: "Trainers fetched successfully",
      data: trainers,
    });
  } catch (error) {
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
    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message
      },
      {status : access.status}
    )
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

    const existingTrainer = await Trainer.findOne({
      email: email.toLowerCase(),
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
      email,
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
    return NextResponse.json(
      {
        success: false,
        message: "Failed to create trainer",
      },
      { status: 500 }
    );
  }
}
