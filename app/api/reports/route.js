
import { NextResponse, connection } from "next/server";
import connectDB from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import Payment from "@/models/Payment";
import Member from "@/models/Member";
import Attendance from "@/models/Attendance";
import User from "@/models/User";
import Trainer from "@/models/Trainer";

export async function GET() {
  // Must stay outside try/catch so Next.js can handle prerender signals.
  await connection();

  try {
    await connectDB();

    const auth = await requirePermission("reports.view");

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const [
      revenueResult,
      paymentStats,
      membershipStats,
      attendanceStats,
      memberGrowth,
      trainerStats,
    ] = await Promise.all([
      Payment.aggregate([
        { $match: { status: "success" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
          },
        },
      ]),

      Payment.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Member.aggregate([
        {
          $group: {
            _id: "$membershipStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      Attendance.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Member.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      User.aggregate([
        {
          $match: {
            role: "member",
            assignedTrainerId: { $ne: null },
          },
        },
        {
          $group: {
            _id: "$assignedTrainerId",
            assignedMembers: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: User.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "trainer",
          },
        },
        { $unwind: "$trainer" },
        {
          $project: {
            _id: 0,
            trainerId: "$trainer._id",
            trainerName: "$trainer.name",
            assignedMembers: 1,
          },
        },
      ]),
    ]);

    const totalMembers = await Member.countDocuments();
    const totalTrainers = await Trainer.countDocuments();

    return NextResponse.json({
      success: true,
      message: "Reports fetched successfully.",
      data: {
        revenue: {
          total: revenueResult[0]?.totalRevenue || 0,
          payments: paymentStats,
        },
        memberships: {
          total: totalMembers,
          statuses: membershipStats,
        },
        attendance: attendanceStats,
        memberGrowth,
        trainers: {
          total: totalTrainers,
          performance: trainerStats,
        },
      },
    });
  } catch (error) {
    console.error("Reports API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch reports." },
      { status: 500 }
    );
  }
}
