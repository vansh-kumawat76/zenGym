
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import DietPlan from "@/models/DietPlan";

export async function GET() {
  try {
    await connectDB();

    const access = await requirePermission("dietPlans.view");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const dietPlans = await DietPlan.find({})
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Diet plans fetched successfully.",
        data: dietPlans,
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
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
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
    } = body;

    if (
      !name?.trim() ||
      !goal ||
      !durationInWeeks ||
      !dailyCalories
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required diet plan details.",
        },
        { status: 400 }
      );
    }

    if (
      !["weight-loss", "muscle-gain", "general-fitness"].includes(goal)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid diet plan goal.",
        },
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

    if (meals !== undefined && !Array.isArray(meals)) {
      return NextResponse.json(
        {
          success: false,
          message: "Meals must be provided as an array.",
        },
        { status: 400 }
      );
    }

    const dietPlan = await DietPlan.create({
      name: name.trim(),
      description,
      goal,
      dietaryPreference: dietaryPreference || "vegetarian",
      durationInWeeks: Number(durationInWeeks),
      dailyCalories: Number(dailyCalories),
      meals: meals || [],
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
      {
        success: false,
        message: "Unable to create diet plan.",
      },
      { status: 500 }
    );
  }
}
