
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Check, Loader2, CreditCard } from "lucide-react";
import Script from "next/script";
import { toast } from "react-toastify";

type MembershipPlan = {
  _id: string;
  name: string;
  durationInDays: number;
  price: number;
  description?: string;
  features: string[];
};

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function MembershipPage() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axios.get("/api/memberships/public");
        setPlans(response.data.data || []);
      } catch (error) {
        console.error("Membership plans error:", error);
        setError("Unable to load membership plans.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

const handlePayment = async (plan: MembershipPlan) => {
  if (processingPlan !== null) return;

  try {
    setProcessingPlan(plan._id);

    // Create Razorpay order
    const response = await axios.post("/api/payments", {
      membershipPlanId: plan._id,
    });

    const { order, keyId } = response.data;

    if (!window.Razorpay) {
      throw new Error("Razorpay Checkout is not loaded. Please try again.");
    }

    const options = {
      key: keyId,
      amount: order.amount,
      currency: order.currency,
      name: "ZenGym",
      description: `${plan.name} Membership`,
      order_id: order.id,

      handler: async (paymentResponse: any) => {
        try {
          const verification = await axios.post(
            "/api/payments/verify",
            paymentResponse
          );

          if (verification.data.success) {
            toast.success("Payment successful!");
          } else {
            toast.error(
              verification.data.message ||
                "Payment verification failed."
            );
          }
        } catch (error) {
          if (axios.isAxiosError(error)) {
            console.log(
              "Verification API Response:",
              error.response?.data
            );
          }

          console.error("Payment verification failed:", error);
          toast.error("Payment verification failed. Please contact support.");
        } finally {
          setProcessingPlan(null);
        }
      },

      modal: {
        ondismiss: () => {
          setProcessingPlan(null);
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("Payment Order API Status:", error.response?.status);
      console.log("Payment Order API Response:", error.response?.data);
      console.log("Payment Order API URL:", error.config?.url);
    } else {
      console.error("Payment error:", error);
    }

    toast.error(
      axios.isAxiosError(error)
        ? error.response?.data?.message ||
            "Unable to start payment. Please try again."
        : error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again."
    );

    setProcessingPlan(null);
  }
};

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <main className="min-h-screen bg-[#080D18] px-5 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-emerald-400">
              Choose Your Plan
            </p>

            <h1 className="text-4xl font-extrabold md:text-5xl">
              Membership Plans
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-gray-400">
              Choose the right membership plan and start your fitness journey.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
            </div>
          ) : error ? (
            <p className="text-center text-red-400">{error}</p>
          ) : plans.length === 0 ? (
            <p className="text-center text-gray-400">
              No membership plans are currently available.
            </p>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan._id}
                  className="rounded-2xl border border-white/10 bg-[#111827] p-8 transition hover:-translate-y-2 hover:border-emerald-400/50"
                >
                  <h2 className="text-2xl font-bold">{plan.name}</h2>

                  <p className="mt-3 min-h-12 text-sm text-gray-400">
                    {plan.description ||
                      "Start your fitness journey with us."}
                  </p>

                  <div className="my-7">
                    <span className="text-4xl font-extrabold text-emerald-400">
                      ₹{plan.price}
                    </span>

                    <p className="mt-2 text-sm text-gray-400">
                      {plan.durationInDays} Days
                    </p>
                  </div>

                  <div className="mb-8 space-y-3">
                    {plan.features.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 text-sm text-gray-300"
                      >
                        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                        {feature}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePayment(plan)}
                    disabled={processingPlan !== null}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {processingPlan === plan._id ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <CreditCard size={18} />
                    )}

                    {processingPlan === plan._id
                      ? "Processing..."
                      : "Pay Now"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
