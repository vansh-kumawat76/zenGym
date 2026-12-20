
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import FranchiseLocation from "@/models/FranchiseLocation";
import { requirePermission } from "@/lib/auth";

// GET: Fetch all franchise locations
export async function GET() {
  try {
    await connectDB();

    const access = await requirePermission("franchises.view");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    const locations = await FranchiseLocation.find().sort({
      city: 1,
    });

    return NextResponse.json({
      success: true,
      locations,
    });
  } catch (error) {
    console.error("Fetch Franchise Locations Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch franchise locations.",
      },
      { status: 500 }
    );
  }
}

// POST: Add a new franchise city
export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("franchises.create");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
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
        {
          success: false,
          message: "Please enter a valid franchise count.",
        },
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
    });

    if (existingCity) {
      return NextResponse.json(
        {
          success: false,
          message: "This city already exists.",
        },
        { status: 409 }
      );
    }

    const location = await FranchiseLocation.create({
      city: city.trim(),
      franchiseCount: count,
      latitude: lat,
      longitude: lng,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Franchise location added successfully.",
        location,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add Franchise Location Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add franchise location.",
      },
      { status: 500 }
    );
  }
}
