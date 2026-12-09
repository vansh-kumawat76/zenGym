
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import loginSchema from "@/lib/validations/loginSchema";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "motion/react";
import cloudinaryImages from "@/lib/cloudinary-images";

type LoginFormData = z.infer<typeof loginSchema>;

const BG_IMAGE = cloudinaryImages.about.unisex;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-white/5 py-3 pl-12 pr-4 text-white placeholder:text-stone-500 outline-none transition focus:bg-white/10 focus:ring-4 ${
    hasError
      ? "border-red-400/70 focus:border-red-400 focus:ring-red-400/15"
      : "border-white/10 focus:border-amber-400 focus:ring-amber-400/15"
  }`;

function Icon({
  path,
  className = "h-5 w-5",
}: {
  path: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const ICONS = {
  dumbbell: "M6 6v12M3 9v6M18 6v12M21 9v6M6 12h12",
  mail: "M4 5h16v14H4zM4 7l8 6 8-6",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 018 0v4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z",
  eyeOff: "M3 3l18 18M10.6 5.1A11 11 0 0112 5c6.500 0 10 7 10 7a17 17 0 01-3 3.800M6.600 6.600C3.700 8.500 2 12 2 12s3.500 7 10 7a10 10 0 004-.8",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

export default function DashboardLoginPage() {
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
        portal: "dashboard",
      });

      toast.success(response.data.message || "Login successful!");

      reset();

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Unable to login. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <main className="fixed inset-0 z-50 overflow-hidden bg-[#0b0806]">
      <div className="grid h-full lg:grid-cols-2">
        {/* Left: Desktop Background Image */}
        <section className="relative hidden overflow-hidden lg:block">
          <motion.div
            className="absolute inset-0 bg-cover bg-[position:center_58%]"
            style={{ backgroundImage: `url(${BG_IMAGE})` }}
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 6, ease: "easeOut" }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0806]/90 via-transparent to-transparent" />

          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0b0806] to-transparent" />

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="absolute bottom-8 left-8 right-8"
          >
            <motion.div variants={item} className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400 text-black">
                <Icon path={ICONS.dumbbell} className="h-6 w-6" />
              </div>

              <span className="text-xl font-black tracking-wide text-white">
                Zen<span className="text-amber-400">Gym</span>
              </span>
            </motion.div>

            <motion.h2
              variants={item}
              className="mt-3 text-3xl font-black uppercase text-white drop-shadow-lg xl:text-4xl"
            >
              Train hard.{" "}
              <span className="text-amber-400">Manage smart.</span>
            </motion.h2>
          </motion.div>
        </section>

        {/* Right: Login Form */}
        <div className="relative flex min-h-0 overflow-y-auto p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div
            className="fixed inset-0 bg-cover bg-center lg:hidden"
            style={{ backgroundImage: `url(${BG_IMAGE})` }}
          />

          <div className="fixed inset-0 bg-black/45 lg:hidden" />

          <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/15 blur-3xl" />

          {/* Login Card */}
          <motion.section
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative m-auto w-full max-w-md rounded-3xl border border-white/10 bg-black/55 p-6 shadow-2xl shadow-amber-950/50 backdrop-blur-md sm:p-8"
          >
            <motion.div variants={container} initial="hidden" animate="show">
              <motion.div variants={item} className="text-center">
                <motion.div
                  className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-gray-300 to-gray-500 text-black shadow-lg shadow-amber-500/30"
                  animate={{ rotate: [0, -8, 8, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 2,
                  }}
                >
                  <Icon path={ICONS.dumbbell} className="h-8 w-8" />
                </motion.div>

                <h1 className="mt-3 text-2xl font-bold text-white">
                  Admin / Trainer Login
                </h1>

                <p className="mt-2 text-sm text-stone-400">
                  Dashboard access karne ke liye sign in karein
                </p>
              </motion.div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-5 space-y-4"
              >
                {/* Email */}
                <motion.div variants={item}>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-stone-300"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                      <Icon path={ICONS.mail} />
                    </span>

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      {...register("email")}
                      placeholder="Enter your email"
                      aria-invalid={!!errors.email}
                      className={inputClass(!!errors.email)}
                    />
                  </div>

                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="mt-1.5 text-sm text-red-400"
                    >
                      {errors.email.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Password */}
                <motion.div variants={item}>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-stone-300"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                      <Icon path={ICONS.lock} />
                    </span>

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      {...register("password")}
                      placeholder="Enter your password"
                      aria-invalid={!!errors.password}
                      className={`${inputClass(!!errors.password)} !pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-amber-300"
                    >
                      <Icon
                        path={showPassword ? ICONS.eyeOff : ICONS.eye}
                      />
                    </button>
                  </div>

                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="mt-1.5 text-sm text-red-400"
                    >
                      {errors.password.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Forgot Password */}
                <motion.div variants={item} className="flex justify-end">
                  <a
                    href="/forgot-password"
                    className="text-sm font-medium text-amber-400 transition hover:text-amber-300"
                  >
                    Forgot Password?
                  </a>
                </motion.div>

                {/* Submit */}
                <motion.div variants={item}>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={isSubmitting ? undefined : { scale: 1.02 }}
                    whileTap={isSubmitting ? undefined : { scale: 0.97 }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-300 to-green-900 py-3 font-bold text-black shadow-lg shadow-amber-100/25 transition-shadow hover:shadow-amber-100/50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
                        Logging in...
                      </>
                    ) : (
                      <>
                        Login to Dashboard
                        <Icon path={ICONS.arrow} />
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </form>

              <motion.p
                variants={item}
                className="mt-4 text-center text-xs text-stone-500"
              >
                Sirf authorized admins aur trainers ke liye
              </motion.p>
            </motion.div>
          </motion.section>
        </div>
      </div>
    </main>
  );
}
