
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Member from "@/models/Member";

export async function GET() {
  try {
    await connectDB();

    const auth = await getCurrentUser();

    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    if (auth.role !== "member") {
      return NextResponse.json(
        {
          success: false,
          message: "Only members can access their QR code.",
        },
        { status: 403 }
      );
    }

    const member = await Member.findOne({
      userId: auth.userId,
    });

    if (!member) {
      return NextResponse.json(
        { success: false, message: "Member profile not found." },
        { status: 404 }
      );
    }

    // Generate QR ID for existing members
    if (!member.qrCodeId) {
      member.qrCodeId = `ZEN-${crypto.randomUUID()}`;
      await member.save();
    }

    return NextResponse.json({
      success: true,
      message: "Member QR ID fetched successfully.",
      data: {
        qrCodeId: member.qrCodeId,
      },
    });
  } catch (error) {
    console.error("Member QR Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch QR code." },
      { status: 500 }
    );
  }
}
