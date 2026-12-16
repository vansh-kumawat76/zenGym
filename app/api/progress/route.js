
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { requirePermission, getCurrentUser } from "@/lib/auth";
import Progress from "@/models/Progress";
import Member from "@/models/Member";


export async function GET() {
  try {
    await connectDB();

    const auth = await getCurrentUser();

    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    let filter = {};

    if (auth.role === "member") {
      const member = await Member.findOne({
        userId: auth.userId,
      });

      if (!member) {
        return NextResponse.json(
          { success: false, message: "Member profile not found." },
          { status: 404 }
        );
      }

      filter.memberId = member._id;
    } else if (
      auth.role === "admin" ||
      auth.role === "trainer"
    ) {
      const permission = await requirePermission("progress.view");

      if (!permission.authorized) {
        return NextResponse.json(
          { success: false, message: permission.message },
          { status: permission.status }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      );
    }

    const progressRecords = await Progress.find(filter)
      .populate({
        path: "memberId",
        populate: {
          path: "userId",
          select: "name email phone",
        },
      })
      .populate("recordedBy", "name email")
      .sort({ recordedAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Progress records fetched successfully.",
        data: progressRecords,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch progress error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch progress records." },
      { status: 500 }
    );
  }
}


export async function POST(request) {
  try {
    await connectDB();

    const auth = await requirePermission("progress.create");

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json();

    const {
      memberId,
      weight,
      height,
      bodyFat,
      chest,
      waist,
      hips,
      arms,
      thighs,
      notes,
      recordedAt,
    } = body;

    if (
      !memberId ||
      !mongoose.Types.ObjectId.isValid(memberId) ||
      weight === undefined ||
      weight === null ||
      weight === "" ||
      !Number.isFinite(Number(weight)) ||
      Number(weight) < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid member and weight are required.",
        },
        { status: 400 }
      );
    }

    const memberExists = await Member.exists({ _id: memberId });

    if (!memberExists) {
      return NextResponse.json(
        { success: false, message: "Member not found." },
        { status: 404 }
      );
    }

    if (
      recordedAt !== undefined &&
      (Number.isNaN(Date.parse(recordedAt)) ||
        !Number.isFinite(Date.parse(recordedAt)))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid recorded date." },
        { status: 400 }
      );
    }

    const optionalMeasurements = {
      height,
      bodyFat,
      chest,
      waist,
      hips,
      arms,
      thighs,
    };

    for (const [field, value] of Object.entries(optionalMeasurements)) {
      if (
        value !== undefined &&
        value !== null &&
        value !== "" &&
        (!Number.isFinite(Number(value)) || Number(value) < 0)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid ${field} measurement.`,
          },
          { status: 400 }
        );
      }
    }

    if (
      bodyFat !== undefined &&
      bodyFat !== null &&
      bodyFat !== "" &&
      Number(bodyFat) > 100
    ) {
      return NextResponse.json(
        { success: false, message: "Body fat cannot exceed 100%." },
        { status: 400 }
      );
    }

    const progress = await Progress.create({
      memberId,
      weight: Number(weight),
      ...(height !== undefined && height !== "" && { height: Number(height) }),
      ...(bodyFat !== undefined && bodyFat !== "" && { bodyFat: Number(bodyFat) }),
      ...(chest !== undefined && chest !== "" && { chest: Number(chest) }),
      ...(waist !== undefined && waist !== "" && { waist: Number(waist) }),
      ...(hips !== undefined && hips !== "" && { hips: Number(hips) }),
      ...(arms !== undefined && arms !== "" && { arms: Number(arms) }),
      ...(thighs !== undefined && thighs !== "" && { thighs: Number(thighs) }),
      notes,
      recordedBy: auth.user.userId,
      ...(recordedAt && { recordedAt: new Date(recordedAt) }),
    });

    const populatedProgress = await Progress.findById(progress._id)
      .populate({
        path: "memberId",
        populate: {
          path: "userId",
          select: "name email phone",
        },
      })
      .populate("recordedBy", "name email");

    return NextResponse.json(
      {
        success: true,
        message: "Progress record created successfully.",
        data: populatedProgress,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create progress error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create progress record." },
      { status: 500 }
    );
  }
}
