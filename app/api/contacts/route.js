
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Contact from "@/models/Contact";
import { requirePermission } from "@/lib/auth";
import {
  getPaginationParams,
  getPaginationMeta,
} from "@/lib/pagination";

export async function GET(request) {
  try {
    await connectDB();

    const access = await requirePermission("contacts.view");

    if (!access.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: access.message,
        },
        { status: access.status }
      );
    }

    const { searchParams } = new URL(request.url);

    const { page, limit, skip } =
      getPaginationParams(searchParams);

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";

    const query = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { subject: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (["new", "read", "replied"].includes(status)) {
      query.status = status;
    }

    const [contacts, totalRecords] = await Promise.all([
      Contact.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Contact.countDocuments(query),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Contact messages fetched successfully.",
        data: contacts,
        pagination: getPaginationMeta(
          page,
          limit,
          totalRecords
        ),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact GET API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch contact messages.",
      },
      { status: 500 }
    );
  }
}
