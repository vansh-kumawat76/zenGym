
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import Member from "@/models/Member";
import Attendance from "@/models/Attendance";

export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("attendance.create");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    if (!["admin", "trainer"].includes(access.user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only admin and trainers can scan member QR codes.",
        },
        { status: 403 }
      );
    }

    const { qrCodeId } = await request.json();

    if (!qrCodeId || typeof qrCodeId !== "string") {
      return NextResponse.json(
        { success: false, message: "Valid QR code ID is required." },
        { status: 400 }
      );
    }

    const member = await Member.findOne({
      qrCodeId: qrCodeId.trim(),
    });

    if (!member) {
      return NextResponse.json(
        { success: false, message: "Invalid member QR code." },
        { status: 404 }
      );
    }

    const now = new Date();

    if (
      member.membershipStatus !== "active" ||
      !member.membershipStartDate ||
      !member.membershipEndDate ||
      now < member.membershipStartDate ||
      now > member.membershipEndDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Member does not have an active membership.",
        },
        { status: 403 }
      );
    }

    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const attendance = await Attendance.create({
      memberId: member._id,
      date: startOfDay,
      checkIn: now,
      status: "present",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Member attendance marked successfully.",
        data: attendance,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Attendance already marked for today.",
        },
        { status: 409 }
      );
    }

    console.error("QR Attendance Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to mark attendance." },
      { status: 500 }
    );
  }
}
