
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();

    const user = await getCurrentUser();

    return NextResponse.json({
      success: true,
      isMemberLoggedIn: user?.role === "member",
    });
  } catch (error) {
    console.error("Member status error:", error);

    return NextResponse.json(
      {
        success: false,
        isMemberLoggedIn: false,
      },
      { status: 500 }
    );
  }
}
