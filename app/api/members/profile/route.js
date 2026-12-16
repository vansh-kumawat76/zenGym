
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Member from "@/models/Member";
import MembershipPlan from "@/models/MembershipPlan";
export async function GET() {
  try {
    await connectDB();

    // Verify logged-in user
    const auth = await getCurrentUser();

    if (!auth) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    // Only members can access their profile
    if (auth.role !== "member") {
      return NextResponse.json(
        { success: false, message: "Only members can access this profile." },
        { status: 403 }
      );
    }

    // Fetch logged-in member's profile
    const member = await Member.findOne({
      userId: auth.userId,
    })
      .populate("userId", "name email phone")
      .populate("membershipPlanId", "name durationInDays price");

    if (!member) {
      return NextResponse.json(
        { success: false, message: "Member profile not found." },
        { status: 404 }
      );
    }

    // Ensure permanent QR ID exists
    if (!member.qrCodeId) {
      const { randomUUID } = await import("crypto");
      member.qrCodeId = `ZEN-${randomUUID()}`;
      await member.save();
    }

    return NextResponse.json({
      success: true,
      message: "Member profile fetched successfully.",
      data: {
        personalInfo: {
          name: member.userId?.name || "",
          email: member.userId?.email || "",
          phone: member.userId?.phone || "",
          dateOfBirth: member.dateOfBirth || null,
          gender: member.gender || "",
          address: member.address || "",
        },
        emergencyContact: {
          name: member.emergencyContact?.name || "",
          phone: member.emergencyContact?.phone || "",
          relationship: member.emergencyContact?.relationship || "",
        },
        membership: {
          plan: member.membershipPlanId?.name || "No Plan",
          durationInDays: member.membershipPlanId?.durationInDays || null,
          price: member.membershipPlanId?.price || null,
          startDate: member.membershipStartDate || null,
          endDate: member.membershipEndDate || null,
          status: member.membershipStatus || "pending",
        },
        qrCodeId: member.qrCodeId,
      },
    });
  } catch (error) {
    console.error("Member Profile Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch member profile.",
      },
      { status: 500 }
    );
  }
}
