
import { NextResponse } from "next/server";
import connectDB from "@/config/db";
import Trainer from "@/models/Trainer";
import mongoose from "mongoose";
import { requirePermission } from "@/lib/auth";
// GET: Single Trainer
export async function GET(request, { params }) {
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
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid trainer ID" },
        { status: 400 }
      );
    }

    const trainer = await Trainer.findById(id);

    if (!trainer) {
      return NextResponse.json(
        { success: false, message: "Trainer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Trainer fetched successfully",
      data: trainer,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch trainer" },
      { status: 500 }
    );
  }
}

// PUT: Update Trainer
export async function PUT(request, { params }) {
  try {
    await connectDB();
     const access = await requirePermission("trainers.update");

if (!access.authorized) {
  return NextResponse.json(
    {
      success: false,
      message: access.message,
    },
    { status: access.status }
  );
}
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid trainer ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "name",
      "email",
      "phone",
      "specialization",
      "experience",
      "salary",
      "availability",
      "status",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "No update data provided" },
        { status: 400 }
      );
    }

    const trainer = await Trainer.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!trainer) {
      return NextResponse.json(
        { success: false, message: "Trainer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Trainer updated successfully",
      data: trainer,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to update trainer" },
      { status: 500 }
    );
  }
}

// DELETE: Delete Trainer
export async function DELETE(request, { params }) {
  try {
    await connectDB();
     const access = await requirePermission("trainers.delete");

if (!access.authorized) {
  return NextResponse.json(
    {
      success: false,
      message: access.message,
    },
    { status: access.status }
  );
}
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid trainer ID" },
        { status: 400 }
      );
    }

    const trainer = await Trainer.findByIdAndDelete(id);

    if (!trainer) {
      return NextResponse.json(
        { success: false, message: "Trainer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Trainer deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to delete trainer" },
      { status: 500 }
    );
  }
}
