
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import Progress from "@/models/Progress";

const populateProgress = (query) =>
  query
    .populate({
      path: "memberId",
      populate: {
        path: "userId",
        select: "name email phone",
      },
    })
    .populate("recordedBy", "name email");

export async function GET(request, { params }) {
  try {
    await connectDB();

    const auth = await requirePermission("progress.view");

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid progress record ID." },
        { status: 400 }
      );
    }

    const progress = await populateProgress(Progress.findById(id));

    if (!progress) {
      return NextResponse.json(
        { success: false, message: "Progress record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Progress record fetched successfully.",
        data: progress,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch progress error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch progress record." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();

    const auth = await requirePermission("progress.update");

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid progress record ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "weight",
      "height",
      "bodyFat",
      "chest",
      "waist",
      "hips",
      "arms",
      "thighs",
      "notes",
      "recordedAt",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided for update." },
        { status: 400 }
      );
    }

    const numericFields = [
      "weight",
      "height",
      "bodyFat",
      "chest",
      "waist",
      "hips",
      "arms",
      "thighs",
    ];

    for (const field of numericFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        const value = updates[field];

        if (
          value === "" ||
          value === null ||
          !Number.isFinite(Number(value)) ||
          Number(value) < (field === "weight" || field === "height" ? 1 : 0)
        ) {
          return NextResponse.json(
            { success: false, message: `Invalid ${field} measurement.` },
            { status: 400 }
          );
        }

        updates[field] = Number(value);
      }
    }

    if (updates.bodyFat !== undefined && updates.bodyFat > 100) {
      return NextResponse.json(
        { success: false, message: "Body fat cannot exceed 100%." },
        { status: 400 }
      );
    }

    if (updates.notes !== undefined && typeof updates.notes !== "string") {
      return NextResponse.json(
        { success: false, message: "Notes must be a string." },
        { status: 400 }
      );
    }

    if (updates.recordedAt !== undefined) {
      const date = new Date(updates.recordedAt);

      if (!updates.recordedAt || Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid recorded date." },
          { status: 400 }
        );
      }

      updates.recordedAt = date;
    }

    const progress = await Progress.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!progress) {
      return NextResponse.json(
        { success: false, message: "Progress record not found." },
        { status: 404 }
      );
    }

    const populatedProgress = await populateProgress(
      Progress.findById(progress._id)
    );

    return NextResponse.json(
      {
        success: true,
        message: "Progress record updated successfully.",
        data: populatedProgress,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update progress error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update progress record." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const auth = await requirePermission("progress.delete");

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid progress record ID." },
        { status: 400 }
      );
    }

    const progress = await Progress.findByIdAndDelete(id);

    if (!progress) {
      return NextResponse.json(
        { success: false, message: "Progress record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Progress record deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete progress error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete progress record." },
      { status: 500 }
    );
  }
}
