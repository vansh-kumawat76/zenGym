
import connectDB from "@/lib/db";
import Role from "@/models/Role";
import Permission from "@/models/Permission";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const auth = await requirePermission("roles.update");

if (!auth.authorized) {
  return NextResponse.json(
    {
      success: false,
      message: auth.message,
    },
    { status: auth.status }
  );
}
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role ID.",
        },
        { status: 400 }
      );
    }

    const { permissions } = await request.json();

    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        {
          success: false,
          message: "Permissions must be an array.",
        },
        { status: 400 }
      );
    }

    const role = await Role.findById(id);

    if (!role) {
      return NextResponse.json(
        {
          success: false,
          message: "Role not found.",
        },
        { status: 404 }
      );
    }

    const validPermissions = await Permission.find({
      _id: { $in: permissions },
    }).select("_id");

    if (validPermissions.length !== new Set(permissions).size) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more permission IDs are invalid.",
        },
        { status: 400 }
      );
    }

    role.permissions = validPermissions.map(
      (permission) => permission._id
    );

    await role.save();

    await role.populate("permissions", "name key module");

    return NextResponse.json(
      {
        success: true,
        message: "Role permissions updated successfully.",
        data: role,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Update role error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update role permissions.",
        errorName : error.name
      },
      { status: 500 }
    );
  }
}
