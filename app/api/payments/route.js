
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Razorpay from "razorpay";

import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Member from "@/models/Member";
import MembershipPlan from "@/models/MembershipPlan";
import Payment from "@/models/Payment";

export async function POST(request) {
  try {
    await connectDB();

    const auth = await getCurrentUser();

    if (!auth) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to continue.",
        },
        { status: 401 }
      );
    }

    if (auth.role !== "member") {
      return NextResponse.json(
        {
          success: false,
          message: "Only members can create payment orders.",
        },
        { status: 403 }
      );
    }

    const { membershipPlanId } = await request.json();

    if (!membershipPlanId) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan is required.",
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(membershipPlanId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan ID.",
        },
        { status: 400 }
      );
    }

    const member = await Member.findOne({
      userId: auth.userId,
    });

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member profile not found.",
        },
        { status: 404 }
      );
    }

    const plan = await MembershipPlan.findOne({
      _id: membershipPlanId,
      isActive: true,
    });

    if (!plan) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan not found or inactive.",
        },
        { status: 404 }
      );
    }

    if (!Number.isFinite(plan.price) || plan.price <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan price.",
        },
        { status: 400 }
      );
    }

    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      throw new Error("Razorpay credentials are not configured.");
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(plan.price * 100),
      currency: "INR",
      receipt: `gym_${Date.now()}`,
    });

    await Payment.create({
      memberId: member._id,
      membershipPlanId: plan._id,
      amount: plan.price,
      currency: "INR",
      razorpayOrderId: order.id,
      status: "pending",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Payment order created successfully.",
        order,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Payment Order Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create payment order.",
      },
      { status: 500 }
    );
  }
}
