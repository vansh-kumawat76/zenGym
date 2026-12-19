
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requirePermission, getCurrentUser } from "@/lib/auth";
import DietPlan from "@/models/DietPlan";
import Member from "@/models/Member";
import {
  getPaginationParams,
  getPaginationMeta,
} from "@/lib/pagination";

export async function GET(request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const { page, limit, skip } =
      getPaginationParams(searchParams);

    const search = searchParams.get("search")?.trim() || "";

    let filter = {};

    if (user.role === "member") {
      const member = await Member.findOne({
        userId: user.userId,
      }).select("_id");

      if (!member) {
        return NextResponse.json(
          { success: false, message: "Member profile not found." },
          { status: 404 }
        );
      }

      filter = {
        assignedMembers: member._id,
        isActive: true,
      };
    } else {
      const access = await requirePermission("dietPlans.view");

      if (!access.authorized) {
        return NextResponse.json(
          { success: false, message: access.message },
          { status: access.status }
        );
      }

      if (!["admin", "trainer"].includes(user.role)) {
        return NextResponse.json(
          { success: false, message: "Access denied." },
          { status: 403 }
        );
      }
    }

    // Server-side search
    const queryFilter = search
      ? {
          $and: [
            filter,
            {
              $or: [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
              ],
            },
          ],
        }
      : filter;

    const [dietPlans, totalRecords] = await Promise.all([
      DietPlan.find(queryFilter)
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      DietPlan.countDocuments(queryFilter),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Diet plans fetched successfully.",
        data: dietPlans,
        pagination: getPaginationMeta(
          page,
          limit,
          totalRecords
        ),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get diet plans error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch diet plans.",
      },
      { status: 500 }
    );
  }
}


export async function POST(request) {
  try {
    await connectDB();

    const access = await requirePermission("dietPlans.create");

    if (!access.authorized) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status }
      );
    }

    if (!["admin", "trainer"].includes(access.user.role)) {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      name,
      description,
      goal,
      dietaryPreference,
      durationInWeeks,
      dailyCalories,
      meals,
      assignedMembers = [],
    } = body;

    if (!name?.trim() || !goal || !durationInWeeks || !dailyCalories) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required diet plan details.",
        },
        { status: 400 }
      );
    }

    if (!["weight-loss", "muscle-gain", "general-fitness"].includes(goal)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid diet plan goal." },
        { status: 400 }
      );
    }

    if (
      !["vegetarian", "non-vegetarian", "vegan"].includes(
        dietaryPreference || "vegetarian"
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid dietary preference.",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(Number(durationInWeeks)) ||
      Number(durationInWeeks) < 1 ||
      !Number.isFinite(Number(dailyCalories)) ||
      Number(dailyCalories) < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid duration and calorie values.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(assignedMembers)) {
      return NextResponse.json(
        { success: false, message: "Assigned members must be an array." },
        { status: 400 }
      );
    }

    if (meals !== undefined && !Array.isArray(meals)) {
      return NextResponse.json(
        { success: false, message: "Meals must be provided as an array." },
        { status: 400 }
      );
    }

    const uniqueMemberIds = [...new Set(assignedMembers.map(String))];

    if (!uniqueMemberIds.every((id) => /^[a-f\d]{24}$/i.test(id))) {
      return NextResponse.json(
        { success: false, message: "Invalid member ID." },
        { status: 400 }
      );
    }

    if (uniqueMemberIds.length > 0) {
      const memberCount = await Member.countDocuments({
        _id: { $in: uniqueMemberIds },
      });

      if (memberCount !== uniqueMemberIds.length) {
        return NextResponse.json(
          { success: false, message: "One or more members were not found." },
          { status: 400 }
        );
      }
    }

    const dietPlan = await DietPlan.create({
      name: name.trim(),
      description,
      goal,
      dietaryPreference: dietaryPreference || "vegetarian",
      durationInWeeks: Number(durationInWeeks),
      dailyCalories: Number(dailyCalories),
      meals: meals || [],
      assignedMembers: uniqueMemberIds,
      createdBy: access.user.userId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Diet plan created successfully.",
        data: dietPlan,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create diet plan error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create diet plan." },
      { status: 500 }
    );
  }
}
