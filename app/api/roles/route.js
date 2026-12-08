import connectDB from "@/lib/db";
import Role from "@/models/Role";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { unstable_rethrow } from "next/navigation";
export async function GET() {
  try {
    await connectDB();
const auth = await requirePermission("roles.view");

if (!auth.authorized) {
  return NextResponse.json(
    {
      success: false,
      message: auth.message,
    },
    { status: auth.status }
  );
}
    const roles = await Role.find({})
      .populate("permissions", "name key module")
      .sort({ createdAt: 1 });

    return NextResponse.json(
      {
        success: true,
        message: "Roles fetched successfully.",
        data: roles,
      },
      { status: 200 }
    );

  } catch (error) {
    unstable_rethrow(error);
    console.error("Get roles error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch roles. Please try again later.",
      },
      { status: 500 }
    );
  }
}
