
import connectDB from "@/lib/db";
import User from "@/models/User";
import Member from "@/models/Member";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();

    const existingMembers = await Member.find().distinct("userId");

    const availableUsers = await User.find({
      _id: { $nin: existingMembers },
      role: "member",
    }).select("name email phone");

    return NextResponse.json(
      {
        success: true,
        message: "Available users fetched successfully.",
        data: availableUsers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Available Users Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch available users.",
      },
      { status: 500 }
    );
  }
}
