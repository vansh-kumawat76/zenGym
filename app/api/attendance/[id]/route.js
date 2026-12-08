import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import mongoose from "mongoose";
import Attendance from "@/models/Attendance";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const access = await requirePermission("attendance.view");
    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status },
      );
    }
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid attendance ID.",
        },
        { status: 400 },
      );
    }

    const existAttendance = await Attendance.findById(id).populate({
      path: "memberId",
      populate: {
        path: "userId",
        select: "name email phone",
      },
    });
    if (!existAttendance) {
      return NextResponse.json(
        {
          success: false,
          message: "Attendance not found.",
        },
        { status: 404 },
      );
    }
    return NextResponse.json(
      {
        success: true,
        message: "Attendance record fetched successfully.",
        data: existAttendance,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch attendance record.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request,{params}) {
    try {
        await connectDB();
        const access = await requirePermission("attendance.update");
        if(!access.authorized) {
            return NextResponse.json({
                success : false,
                message : access.message
            },
            {status : access.status}
        )
        }
        const {id} = await params;

        if(!mongoose.Types.ObjectId.isValid(id)) {
          return NextResponse.json({
            success : false,
            message : "Invalid attendance ID."
          },
          {status : 400}
        )
        }
        const existAttendance = await Attendance.findById(id);
        if(!existAttendance) {
            return NextResponse.json({
                success : false,
                message : "Attendance not found.",
            },
            {status : 404}
        )
        }
        const {checkIn, checkOut, status} = await request.json();
        if(status && !["present", "absent", "late"].includes(status)) {
            return NextResponse.json({
                success : false,
                message : "Invalid attendance status.",
            },
            {status : 400}
        )
        }
        const updatedAttendance = await Attendance.findByIdAndUpdate(
            id,
            {
                ...(checkIn !== undefined && {checkIn}),
                ...(checkOut !== undefined && {checkOut}),
                ...(status !== undefined && {status}),
            },
            {
                new : true,
                runValidators : true,
            }
        );
        return NextResponse.json({
            success : true,
            message : "Attendance updated successfully.",
            data : updatedAttendance
        },
        {status : 200}
    )
    }
    catch(error) {
        return NextResponse.json({
            success : false,
            message : "Unable to update attendance record.",
        },
        {status : 500}
    )
    }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const access = await requirePermission("attendance.delete");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const { id } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid attendance ID.",
    },
    { status: 400 }
  );
}
const existAttendance = await Attendance.findById(id);

if (!existAttendance) {
  return NextResponse.json(
    {
      success: false,
      message: "Attendance not found.",
    },
    { status: 404 }
  );
}
await Attendance.findByIdAndDelete(id);

return NextResponse.json(
  {
    success: true,
    message: "Attendance deleted successfully.",
  },
  { status: 200 }
);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete attendance record.",
      },
      { status: 500 }
    );
  }
}