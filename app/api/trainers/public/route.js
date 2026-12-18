
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Trainer from "@/models/Trainer";

// GET: Public Active Trainers
export async function GET() {
  try {
    await connectDB();

    const trainers = await Trainer.find({
      status: "Active",
    })
      .select("name specialization image experience availability status")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      message: "Trainers fetched successfully",
      data: trainers,
    });
  } catch (error) {
    console.error("Public trainers fetch error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch trainers",
      },
      { status: 500 }
    );
  }
}
