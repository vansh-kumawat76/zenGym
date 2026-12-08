
import connectDB from "@/lib/db";
import { NextResponse } from "next/server";
import Attendance from "@/models/Attendance";
import {requirePermission} from "@/lib/auth"
import Member from "@/models/Member";
import { success } from "zod";


export async function GET(request) {
  try {
    await connectDB();

    const attendance = await Attendance.find()
      .populate({
        path: "memberId",
        populate: {
          path: "userId",
          select: "name email phone",
        },
      })
      .sort({ date: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Attendance records fetched successfully.",
        data: attendance,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch attendance records.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const access = await requirePermission("attendance.create");
    if(!access.authorized) {
      return NextResponse.json({
        success : false,
        message : access.message,
      },
      {status : access.status}
    );
    }
  const {memberId, date, checkIn, checkOut, status} = await request.json();
    if(!memberId || !date) {
      return NextResponse.json({
        success : false,
        message : "Member ID & attendance date are required.",
      },
      {status : 400}
    )
    }
    const existMember = await Member.findById(memberId);
    if(!existMember) {
      return NextResponse.json({
        success : false,
        message : "Member not found.",
      },
      {status : 404}
    )
    }
    const attendanceDate = new Date(date);
    if(Number.isNaN(attendanceDate.getTime())) {
      return NextResponse.json({
        success : false,
        message : "Invalid attendance date."
      },
      {status : 400}
    );
    }

    const startOfDay = new Date(attendanceDate);
    startOfDay.setHours(0,0,0,0,);

    const endOfDay = new Date(attendanceDate);
    endOfDay.setHours(23,59,59,999);

    const existAttendance = await Attendance.findOne({
      memberId,
      date : {
        $gte : startOfDay,
        $lte : endOfDay
      },
    });

    if(existAttendance) {
      return NextResponse.json({
        success : false,
        message : "Attendance already marked for this date.",
      },
      {status : 409}
    )
    }

    if(status && !["present", "absent", "late"].includes(status)) {
      return NextResponse.json({
        success : false,
        message : "Invalid attendance status.",
      },
      {status : 400}
    )
    }

    const newAttendance = await Attendance.create({
      memberId,
      date : startOfDay,
      checkIn,
      checkOut,
      status
    });
    return NextResponse.json({
      success : true,
      message : "Attendance marked successfully.",
      data : newAttendance
    },
    {status : 201}
  )
}
catch(error) {
  return NextResponse.json({
    success : false,
    message : "Unable to process attendance request.",
  },
  {status : 500}
)
}
}