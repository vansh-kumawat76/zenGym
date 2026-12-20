
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import FranchiseLocation from "@/models/FranchiseLocation";
import { requirePermission } from "@/lib/auth";

// PUT: Update franchise location
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("franchises.update");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid franchise location ID." },
        { status: 400 }
      );
    }

    const {
      city,
      franchiseCount,
      latitude,
      longitude,
    } = await request.json();

    if (typeof city !== "string" || !city.trim()) {
      return NextResponse.json(
        { success: false, message: "City name is required." },
        { status: 400 }
      );
    }

    const count = Number(franchiseCount);
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      franchiseCount === undefined ||
      franchiseCount === null ||
      franchiseCount === "" ||
      !Number.isInteger(count) ||
      count < 0
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid franchise count." },
        { status: 400 }
      );
    }

    if (
      latitude === undefined ||
      latitude === null ||
      latitude === "" ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid latitude." },
        { status: 400 }
      );
    }

    if (
      longitude === undefined ||
      longitude === null ||
      longitude === "" ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid longitude." },
        { status: 400 }
      );
    }

    const existingCity = await FranchiseLocation.findOne({
      city: city.trim(),
      _id: { $ne: id },
    });

    if (existingCity) {
      return NextResponse.json(
        { success: false, message: "This city already exists." },
        { status: 409 }
      );
    }

    const location = await FranchiseLocation.findByIdAndUpdate(
      id,
      {
        city: city.trim(),
        franchiseCount: count,
        latitude: lat,
        longitude: lng,
      },
      { new: true, runValidators: true }
    );

    if (!location) {
      return NextResponse.json(
        { success: false, message: "Franchise location not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Franchise location updated successfully.",
      location,
    });
  } catch (error) {
    console.error("Update Franchise Location Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update franchise location." },
      { status: 500 }
    );
  }
}

// DELETE: Remove franchise location
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("franchises.delete");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid franchise location ID." },
        { status: 400 }
      );
    }

    const location = await FranchiseLocation.findByIdAndDelete(id);

    if (!location) {
      return NextResponse.json(
        { success: false, message: "Franchise location not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Franchise location deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Franchise Location Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete franchise location." },
      { status: 500 }
    );
  }
}
