
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Check,
  Loader2,
  CreditCard,
  ArrowRight,
  Dumbbell,
  Trophy,
  ShieldCheck,
  Zap,
  Star,
  Clock,
} from "lucide-react";
import Script from "next/script";
import { toast } from "react-toastify";
import { motion } from "motion/react";

import Navbar from "@/components/layout/Navbar";
import cloudinaryImages from "@/lib/cloudinary-images";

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

const benefits = [
  {
    icon: Dumbbell,
    title: "Premium Equipment",
    description: "Train with quality gym equipment designed for better performance.",
  },
  {
    icon: Trophy,
    title: "Expert Trainers",
    description: "Get guidance from experienced fitness professionals.",
  },
  {
    icon: Zap,
    title: "Personal Growth",
    description: "Stay consistent and work towards your fitness goals.",
  },
  {
    icon: ShieldCheck,
    title: "Supportive Environment",
    description: "Be part of a community that motivates you every day.",
  },
];

const faqs = [
  {
    question: "How can I purchase a membership?",
    answer:
      "Choose your preferred membership plan and click Pay Now. Complete the payment through our secure Razorpay checkout.",
  },
  {
    question: "Can I choose a plan according to my goals?",
    answer:
      "Yes. Compare the available plans and their features to find the membership that suits your fitness journey.",
  },
  {
    question: "When does my membership start?",
    answer:
      "Your membership is activated after successful payment verification and processing.",
  },
];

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
        setError("Unable to load membership plans. Please try again later.");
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
            toast.error(
              "Payment verification failed. Please contact support."
            );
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

      <main className="min-h-screen overflow-hidden bg-[#090909] text-white selection:bg-orange-500 selection:text-black">
        <Navbar />

        {/* HERO SECTION */}

        <section className="relative isolate flex min-h-[68vh] items-center overflow-hidden px-5 pb-20 pt-32 sm:px-10 lg:min-h-[75vh] lg:px-16">
          <img
            src={cloudinaryImages.home.hero}
            alt="ZenGym gym membership and professional fitness training"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/75 to-black/30" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090909] via-transparent to-black/20" />

          <div className="mx-auto w-full max-w-[1450px]">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl"
            >
              <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-orange-400/40 bg-black/40 px-5 py-3 backdrop-blur-md">
                <Star size={15} className="fill-orange-500 text-orange-500" />
                <span className="text-[10px] font-bold uppercase tracking-[3px] text-orange-400 sm:text-xs">
                  Invest In Your Fitness
                </span>
              </div>

              <h1 className="text-[clamp(2.8rem,6vw,6rem)] font-black uppercase leading-[0.95] tracking-[-0.065em]">
                Choose Your
                <span className="mt-2 block text-orange-500">
                  Membership.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-sm leading-8 text-zinc-300 sm:text-base lg:text-lg">
                Your fitness journey deserves the right plan. Explore our
                memberships, find what works for you and take the first step
                towards a stronger version of yourself.
              </p>

              <a
                href="#plans"
                className="group mt-9 inline-flex items-center gap-4 rounded-lg bg-orange-500 px-8 py-4 text-sm font-black uppercase tracking-wider text-black transition hover:-translate-y-1 hover:bg-orange-400"
              >
                Explore Plans
                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-2"
                />
              </a>
            </motion.div>
          </div>
        </section>

        {/* MEMBERSHIP PLANS */}

        <section
          id="plans"
          className="scroll-mt-24 px-5 py-24 sm:px-10 lg:px-16 lg:py-32"
        >
          <div className="mx-auto max-w-[1450px]">
            <div className="mb-16 text-center">
              <p className="mb-5 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[4px] text-orange-500">
                <span className="h-px w-10 bg-orange-500" />
                Find Your Perfect Fit
                <span className="h-px w-10 bg-orange-500" />
              </p>

              <h2 className="text-4xl font-black uppercase tracking-tight sm:text-6xl">
                Membership
                <span className="text-zinc-500"> Plans.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
                Flexible membership options to help you stay committed,
                motivated and focused on your goals.
              </p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
                <p className="mt-5 text-sm text-zinc-400">
                  Loading membership plans...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-16 text-center">
                <p className="text-lg font-bold text-red-400">{error}</p>
              </div>
            ) : plans.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111111] px-5 py-16 text-center">
                <CreditCard className="mx-auto mb-5 text-orange-500" size={42} />
                <h3 className="text-xl font-bold">
                  No Membership Plans Available
                </h3>
                <p className="mt-3 text-sm text-zinc-400">
                  Our membership plans will be available soon. Please check
                  back later.
                </p>
              </div>
            ) : (
              <div className="grid items-stretch gap-7 md:grid-cols-2 lg:grid-cols-3">
                {plans.map((plan, index) => {
                  const featured = plans.length > 1 && index === 1;

                  return (
                    <motion.article
                      key={plan._id}
                      initial={{ opacity: 0, y: 35 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.55, delay: index * 0.1 }}
                      whileHover={{ y: -8 }}
                      className={`relative flex flex-col overflow-hidden rounded-2xl border p-7 transition-colors duration-300 sm:p-9 ${
                        featured
                          ? "border-orange-500/70 bg-[#19130f] shadow-[0_15px_60px_rgba(249,115,22,0.09)]"
                          : "border-white/10 bg-[#111111] hover:border-orange-500/40"
                      }`}
                    >
                      {featured && (
                        <div className="absolute right-0 top-0 rounded-bl-xl bg-orange-500 px-5 py-2 text-[10px] font-black uppercase tracking-[2px] text-black">
                          Featured Plan
                        </div>
                      )}

                      <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/10">
                        <Dumbbell className="text-orange-500" size={27} />
                      </div>

                      <h3 className="text-2xl font-black uppercase tracking-tight">
                        {plan.name}
                      </h3>

                      <p className="mt-4 min-h-[52px] text-sm leading-7 text-zinc-400">
                        {plan.description ||
                          "Start your fitness journey with ZenGym and work towards your goals."}
                      </p>

                      <div className="my-8 border-y border-white/10 py-7">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-5xl font-black tracking-tight text-orange-500">
                            ₹{Number(plan.price).toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400">
                          <Clock size={16} className="text-orange-500" />
                          {plan.durationInDays} Days Membership
                        </div>
                      </div>

                      <div className="mb-9 flex-1">
                        <p className="mb-5 text-xs font-black uppercase tracking-[3px] text-zinc-300">
                          Plan Benefits
                        </p>

                        <div className="space-y-4">
                          {(plan.features || []).map((feature, featureIndex) => (
                            <div
                              key={`${plan._id}-${featureIndex}`}
                              className="flex items-start gap-3 text-sm leading-6 text-zinc-300"
                            >
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/15">
                                <Check
                                  size={13}
                                  className="text-orange-500"
                                />
                              </span>
                              {feature}
                            </div>
                          ))}

                          {(!plan.features || plan.features.length === 0) && (
                            <p className="text-sm text-zinc-500">
                              Membership benefits will be shared at the gym.
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePayment(plan)}
                        disabled={processingPlan !== null}
                        className={`flex w-full items-center justify-center gap-3 rounded-lg px-5 py-4 text-sm font-black uppercase tracking-wider transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
                          featured
                            ? "bg-orange-500 text-black hover:bg-orange-400"
                            : "border border-orange-500/50 bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-black"
                        }`}
                      >
                        {processingPlan === plan._id ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <CreditCard size={18} />
                        )}

                        {processingPlan === plan._id
                          ? "Processing..."
                          : "Pay Now"}

                        {processingPlan !== plan._id && (
                          <ArrowRight size={17} />
                        )}
                      </button>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* WHY CHOOSE ZENGYM */}

        <section className="border-y border-white/10 bg-[#111111] px-5 py-24 sm:px-10 lg:px-16 lg:py-28">
          <div className="mx-auto max-w-[1450px]">
            <div className="mb-16 text-center">
              <p className="mb-5 text-xs font-black uppercase tracking-[4px] text-orange-500">
                The ZenGym Difference
              </p>

              <h2 className="text-4xl font-black uppercase sm:text-6xl">
                More Than
                <span className="text-zinc-500"> A Membership.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400">
                Get the right environment, guidance and motivation to keep
                moving forward.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map(({ icon: Icon, title, description }, index) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -7 }}
                  className="rounded-xl border border-white/10 bg-[#090909] p-7 transition-colors hover:border-orange-500/50"
                >
                  <Icon size={32} className="mb-8 text-orange-500" />

                  <h3 className="text-lg font-black uppercase">{title}</h3>

                  <p className="mt-4 text-sm leading-7 text-zinc-400">
                    {description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}

        <section className="px-5 py-24 sm:px-10 lg:px-16 lg:py-28">
          <div className="mx-auto grid max-w-[1200px] gap-14 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-5 text-xs font-black uppercase tracking-[4px] text-orange-500">
                Got Questions?
              </p>

              <h2 className="text-4xl font-black uppercase sm:text-5xl">
                Frequently
                <span className="block text-zinc-500">Asked Questions.</span>
              </h2>

              <p className="mt-6 text-sm leading-7 text-zinc-400">
                Everything you need to know before choosing your ZenGym
                membership.
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-white/10 bg-[#111111] p-6 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <span className="text-sm font-black text-orange-500">
                      0{index + 1}
                    </span>

                    <div>
                      <h3 className="text-base font-bold sm:text-lg">
                        {faq.question}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-zinc-400">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}

        <section className="relative isolate overflow-hidden px-5 py-24 text-center sm:px-10 lg:py-32">
          <img
            src={cloudinaryImages.home.image}
            alt="ZenGym gym environment for strength training and fitness"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 -z-10 bg-black/85" />

          <div className="mx-auto max-w-3xl">
            <p className="mb-6 text-xs font-black uppercase tracking-[4px] text-orange-500">
              Your Transformation Starts Here
            </p>

            <h2 className="text-4xl font-black uppercase leading-tight sm:text-6xl">
              Make Your
              <span className="block text-orange-500">Move Today.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-zinc-300">
              Choose your membership, stay consistent and take another step
              towards your strongest self.
            </p>

            <a
              href="#plans"
              className="mt-9 inline-flex items-center gap-3 rounded-lg bg-orange-500 px-8 py-4 text-sm font-black uppercase tracking-wider text-black transition hover:-translate-y-1 hover:bg-orange-400"
            >
              Choose Your Plan
              <ArrowRight size={19} />
            </a>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="border-t border-white/10 bg-[#090909] px-5 py-10 sm:px-10 lg:px-16">
          <div className="mx-auto flex max-w-[1450px] flex-col items-center justify-between gap-5 md:flex-row">
            <Link href="/" className="text-3xl font-black tracking-tight">
              ZEN<span className="text-orange-500">GYM.</span>
            </Link>

            <p className="text-center text-xs uppercase tracking-[2px] text-zinc-500">
              Train Hard. Stay Strong. Live Better.
            </p>

            <p className="text-xs text-zinc-600">
              © 2026 ZenGym. All rights reserved.
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
