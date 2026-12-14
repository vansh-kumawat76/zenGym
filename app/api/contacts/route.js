
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Contact from "@/models/Contact";
import { requirePermission } from "@/lib/auth";

export async function GET() {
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

    const contacts = await Contact.find().sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Contact messages fetched successfully.",
        data: contacts,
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
