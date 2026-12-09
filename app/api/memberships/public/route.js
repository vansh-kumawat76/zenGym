
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MembershipPlan from "@/models/MembershipPlan";

export async function GET() {
  try {
    await connectDB();

    const membershipPlans = await MembershipPlan.find({
      isActive: true,
    })
      .select("name durationInDays price description features")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Membership plans retrieved successfully.",
        data: membershipPlans,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Public membership plans error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve membership plans.",
      },
      { status: 500 }
    );
  }
}
