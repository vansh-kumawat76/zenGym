import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import FranchiseLocation from "@/models/FranchiseLocation";

export async function GET() {
  try {
    await connectDB();

    const locations = await FranchiseLocation.find()
      .select("city franchiseCount latitude longitude")
      .sort({ city: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      locations,
    });
  } catch (error) {
    console.error("Public franchise locations error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch franchise locations.",
      },
      { status: 500 }
    );
  }
}