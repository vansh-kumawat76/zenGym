
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { seedPermissions } from "@/lib/seed/permissions";
import { seedRoles } from "@/lib/seed/roles";
import connectDB from "@/lib/db";
export async function POST() {
  try {
    await connectDB();
    const access = await requirePermission("roles.update");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    if (access.user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Only Admin can seed permissions and roles.",
        },
        { status: 403 }
      );
    }

    const permissionResult = await seedPermissions();

    if (!permissionResult.success) {
      return NextResponse.json(permissionResult, { status: 500 });
    }

    const roleResult = await seedRoles();

    if (!roleResult.success) {
      return NextResponse.json(roleResult, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Permissions and roles seeded successfully.",
    });
  } catch (error) {
    console.error("Seed API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to seed permissions and roles.",
      },
      { status: 500 }
    );
  }
}
