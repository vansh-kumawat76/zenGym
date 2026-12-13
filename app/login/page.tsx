
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import loginSchema from "@/lib/validations/loginSchema";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { z } from "zod";
import { motion } from "motion/react";
import {
  Dumbbell,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Activity,
  Zap,
} from "lucide-react";

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await api.post("/api/auth/login", {
        ...data,
        portal: "frontend",
      });

      toast.success(response.data.message || "Login successful!");

      reset();

      router.push("/");
      router.refresh();
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to login. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050b16] px-4 py-8 text-white sm:px-6 lg:px-8">

      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center">

        <div className="grid w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#0d1728] shadow-[0_25px_100px_rgba(0,0,0,0.45)] lg:grid-cols-2">

          {/* LEFT BRANDING SECTION */}
          <motion.section
            initial={{ opacity: 0, x: -35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#102d2a] via-[#10251f] to-[#07121e] p-12 lg:flex"
          >
            {/* Decorative Circles */}
            <div className="absolute -right-32 top-20 h-96 w-96 rounded-full border border-emerald-400/10" />
            <div className="absolute -right-20 top-32 h-72 w-72 rounded-full border border-emerald-400/10" />
            <div className="absolute -right-8 top-44 h-48 w-48 rounded-full border border-emerald-400/10" />

            <div className="absolute right-10 top-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-[90px]" />

            {/* Logo */}
            <Link href="/" className="relative z-10 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20">
                <Dumbbell size={27} strokeWidth={2.5} />
              </div>

              <div>
                <h2 className="text-2xl font-black tracking-wider">
                  ZEN<span className="text-emerald-400">GYM</span>
                </h2>
                <p className="text-[10px] font-medium tracking-[3px] text-slate-400">
                  FITNESS REDEFINED
                </p>
              </div>
            </Link>

            {/* Main Content */}
            <div className="relative z-10 my-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Zap size={14} />
                Your Fitness Journey Starts Here
              </div>

              <h1 className="max-w-lg text-5xl font-black leading-[1.15] tracking-tight xl:text-6xl">
                BUILD YOUR
                <br />
                <span className="text-emerald-400">STRONGER</span>
                <br />
                SELF.
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-slate-300">
                Your goals. Your discipline. Your transformation.
                Take the next step towards a healthier and stronger you
                with ZenGym.
              </p>

              {/* Feature Cards */}
              <div className="mt-10 grid max-w-md grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                  <Activity className="mb-3 text-emerald-400" size={25} />
                  <h3 className="font-bold">Track Progress</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Stay focused on your goals.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                  <ShieldCheck className="mb-3 text-emerald-400" size={25} />
                  <h3 className="font-bold">Your Account</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Your fitness journey, securely.
                  </p>
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs text-slate-500">
              © 2026 ZenGym. All rights reserved.
            </p>
          </motion.section>

          {/* RIGHT LOGIN SECTION */}
          <motion.section
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14"
          >
            <div className="w-full max-w-md">

              {/* Mobile Logo */}
              <Link
                href="/"
                className="mb-10 flex items-center justify-center gap-3 lg:hidden"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
                  <Dumbbell size={25} />
                </div>
                <h2 className="text-2xl font-black tracking-wider">
                  ZEN<span className="text-emerald-400">GYM</span>
                </h2>
              </Link>

              {/* Heading */}
              <div className="mb-9">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                  <LockKeyhole size={23} />
                </div>

                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Welcome Back
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Sign in to your ZenGym account and continue
                  your fitness journey.
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-200">
                    Email Address
                  </label>

                  <div className="group relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-emerald-400"
                    />

                    <input
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email"
                      {...register("email")}
                      className="w-full rounded-xl border border-slate-700/80 bg-[#172438] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10"
                    />
                  </div>

                  {errors.email && (
                    <p className="mt-2 text-xs font-medium text-red-400">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-200">
                    Password
                  </label>

                  <div className="group relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-emerald-400"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      {...register("password")}
                      className="w-full rounded-xl border border-slate-700/80 bg-[#172438] py-4 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-emerald-400"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="mt-2 text-xs font-medium text-red-400">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Forgot Password */}
                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
                  >
                    Forgot Password?
                  </Link>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 py-4 font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:shadow-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Logging in..." : "Login to Account"}

                  {!isSubmitting && (
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </motion.button>
              </form>

              {/* Signup */}
              <div className="mt-8 text-center">
                <p className="text-sm text-slate-400">
                  Don't have an account?{" "}
                  <Link
                    href="/signup"
                    className="font-bold text-emerald-400 transition hover:text-emerald-300"
                  >
                    Create Account
                  </Link>
                </p>
              </div>

              {/* Bottom Note */}
              <div className="mt-10 flex items-center justify-center gap-2 border-t border-white/5 pt-6 text-xs text-slate-500">
                <ShieldCheck size={15} className="text-emerald-400" />
                Your account is protected with secure authentication.
              </div>

            </div>
          </motion.section>

        </div>
      </div>
    </main>
  );
}
