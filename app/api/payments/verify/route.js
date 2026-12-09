
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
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
          message: "Authentication required. Please login.",
        },
        { status: 401 }
      );
    }

    if (auth.role !== "member") {
      return NextResponse.json(
        {
          success: false,
          message: "Only members can verify payments.",
        },
        { status: 403 }
      );
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification details are required.",
        },
        { status: 400 }
      );
    }

    if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payment signature.",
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

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      memberId: member._id,
    });

    if (!payment) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment order not found.",
        },
        { status: 404 }
      );
    }

    // Handle repeated verification.
    if (payment.status === "success") {
      if (payment.razorpayPaymentId === razorpay_payment_id) {
        return NextResponse.json({
          success: true,
          message: "Payment already verified.",
        });
      }

      return NextResponse.json(
        {
          success: false,
          message: "Payment has already been processed.",
        },
        { status: 409 }
      );
    }

    if (payment.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "Payment cannot be verified.",
        },
        { status: 400 }
      );
    }

    // Verify Razorpay credentials.
    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      throw new Error("Razorpay credentials are not configured.");
    }

    // Verify payment signature.
    const expectedSignature = createHmac(
      "sha256",
      process.env.RAZORPAY_KEY_SECRET
    )
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payment signature.",
        },
        { status: 400 }
      );
    }

    // Fetch payment details from Razorpay.
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    // Verify captured status, order, amount and currency.
    if (
      razorpayPayment.status !== "captured" ||
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.amount !== Math.round(payment.amount * 100) ||
      razorpayPayment.currency !== payment.currency
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment has not been captured or details do not match.",
        },
        { status: 400 }
      );
    }

    // Find membership plan.
    const membershipPlan = await MembershipPlan.findById(
      payment.membershipPlanId
    );

    if (!membershipPlan) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership plan not found.",
        },
        { status: 404 }
      );
    }

    if (
      !Number.isInteger(membershipPlan.durationInDays) ||
      membershipPlan.durationInDays <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid membership plan duration.",
        },
        { status: 400 }
      );
    }

    // Calculate membership dates.
    const startDate = new Date();
    const endDate = new Date(startDate);

    endDate.setDate(
      endDate.getDate() + membershipPlan.durationInDays
    );

    // Activate member membership.
    member.membershipPlanId = membershipPlan._id;
    member.membershipStartDate = startDate;
    member.membershipEndDate = endDate;
    member.membershipStatus = "active";

    await member.save();

    // Update payment after successful verification.
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.paymentMethod = razorpayPayment.method;
    payment.status = "success";

    await payment.save();

    return NextResponse.json(
      {
        success: true,
        message: "Payment verified and membership activated successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment Verification Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify payment.",
      },
      { status: 500 }
    );
  }
}
