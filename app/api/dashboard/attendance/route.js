import { NextResponse, connection } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Attendance from "@/models/Attendance";

export async function GET() {
  await connection();

  try {
    await connectDB();

    const auth = await getCurrentUser();

    if (!auth || !["admin", "trainer"].includes(auth.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to view attendance analytics.",
        },
        { status: 403 }
      );
    }

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.aggregate([
      {
        $match: {
          date: {
            $gte: startDate,
            $lte: today,
          },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$date",
                timezone: "Asia/Kolkata",
              },
            },
            status: "$status",
          },
          count: { $sum: 1 },
        },
      },
    ]);

    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const dateKey = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);

      const dayData = {
        date: dateKey,
        day: new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          weekday: "short",
        }).format(date),
        present: 0,
        absent: 0,
        late: 0,
      };

      attendance.forEach((item) => {
        if (item._id.date === dateKey) {
          dayData[item._id.status] = item.count;
        }
      });

      result.push(dayData);
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Dashboard attendance analytics error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch attendance analytics.",
      },
      { status: 500 }
    );
  }
}