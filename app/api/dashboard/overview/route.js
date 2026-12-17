
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

import User from "@/models/User";
import Member from "@/models/Member";
import Payment from "@/models/Payment";

export async function GET() {
  try {
    await connectDB();

    // Dashboard access: Admin and Trainer only
    const auth = await getCurrentUser();

    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (!["admin", "trainer"].includes(auth.role)) {
      return NextResponse.json(
        { success: false, message: "You are not allowed to access this dashboard." },
        { status: 403 }
      );
    }

    const now = new Date();

    // Current month boundaries
    const monthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const nextMonthStart = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );

    // Last 6 months
    const sixMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 5,
      1
    );

    const [
      totalMembers,
      activeMemberships,
      totalTrainers,
      monthlyRevenueResult,
      membershipStats,
      revenueStats,
    ] = await Promise.all([
      Member.countDocuments(),

      Member.countDocuments({
        membershipStatus: "active",
      }),

      User.countDocuments({
        role: "trainer",
      }),

      Payment.aggregate([
        {
          $match: {
            status: "success",
            currency: "INR",
            createdAt: {
              $gte: monthStart,
              $lt: nextMonthStart,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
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

      Payment.aggregate([
        {
          $match: {
            status: "success",
            currency: "INR",
            createdAt: {
              $gte: sixMonthsAgo,
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$amount" },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),
    ]);

    const statusCounts = {
      active: 0,
      expired: 0,
      pending: 0,
      paused: 0,
      cancelled: 0,
    };

    membershipStats.forEach((item) => {
      statusCounts[item._id] = item.count;
    });

    const revenueMap = new Map();

    revenueStats.forEach((item) => {
      const key = `${item._id.year}-${item._id.month}`;
      revenueMap.set(key, item.revenue);
    });

    const monthlyRevenue = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const key = `${date.getFullYear()}-${date.getMonth() + 1}`;

      monthlyRevenue.push({
        month: date.toLocaleString("en-IN", {
          month: "short",
        }),
        revenue: revenueMap.get(key) || 0,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        totalMembers,
        activeMemberships,
        totalTrainers,
        monthlyRevenueAmount:
          monthlyRevenueResult[0]?.total || 0,
        membershipStats: statusCounts,
        monthlyRevenue,
      },
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load dashboard analytics.",
      },
      { status: 500 }
    );
  }
}
