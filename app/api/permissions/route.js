
import connectDB from "@/lib/db";
import Permission from "@/models/Permission";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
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
    const permissions = await Permission.find({})
      .sort({ module: 1, name: 1 });

    return NextResponse.json(
      {
        success: true,
        message: "Permissions fetched successfully.",
        data: permissions,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get permissions error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch permissions.",
      },
      { status: 500 }
    );
  }
}
