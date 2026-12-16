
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
import {
  motion,
  MotionConfig,
  type Variants,
} from "motion/react";
import { GoogleLogin } from "@react-oauth/google";
import {
  Dumbbell,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Flame,
  Timer,
  Trophy,
  Loader2,
} from "lucide-react";
import cloudinaryImages from "@/lib/cloudinary-images";

type LoginFormData = z.infer<typeof loginSchema>;

const BG_IMAGE = cloudinaryImages.about.signup;

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const highlights = [
  { icon: Dumbbell, title: "Strength", text: "Train heavy" },
  { icon: Timer, title: "Discipline", text: "Show up daily" },
  { icon: Trophy, title: "Results", text: "Break records" },
];

const inputClass =
  "w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-yellow-400 focus:bg-black/60 focus:ring-4 focus:ring-yellow-400/15 autofill:shadow-[inset_0_0_0_1000px_#18181b] autofill:[-webkit-text-fill-color:#fff]";

const iconClass =
  "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 transition group-focus-within:text-yellow-400";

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

  // Email and password login
  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await api.post("/api/auth/login", {
        ...data,
        portal: "frontend",
      });

      toast.success(response.data.message || "Login successful!");

      reset();

      // Redirect member to landing page
      router.replace("/");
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

  // Google login
  const handleGoogleSuccess = async (credential: string) => {
    try {
      const response = await api.post("/api/auth/google", {
        credential,
      });

      toast.success(
        response.data.message || "Google login successful!"
      );

      // Redirect member to landing page
      router.replace("/");
      router.refresh();
    } catch (error) {
      if (isAxiosError(error)) {
        const message = error.response?.data?.message;

        if (error.response?.status === 404) {
          toast.error(message || "Please sign up first.");

          setTimeout(() => {
            router.push("/signup");
          }, 1800);

          return;
        }

        toast.error(
          message || "Google login failed. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-dvh flex-col overflow-hidden bg-zinc-950 text-white">

        {/* Background image */}
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${BG_IMAGE}")`,
          }}
          initial={{ scale: 1 }}
          animate={{ scale: 1.12 }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
        />

        {/* Dark overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/50" />

        {/* Header */}
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ rotate: -15, scale: 1.08 }}
              className="grid h-10 w-10 place-items-center rounded-xl bg-yellow-400 text-black"
            >
              <Dumbbell size={22} strokeWidth={2.5} />
            </motion.div>

            <span className="text-xl font-black tracking-tight">
              ZEN<span className="text-yellow-400">GYM</span>
            </span>
          </Link>

          <Link
            href="/signup"
            className="rounded-full border border-yellow-400/60 px-5 py-2 text-sm font-semibold text-yellow-400 backdrop-blur-sm transition hover:bg-yellow-400 hover:text-black"
          >
            Join Now
          </Link>
        </header>

        {/* Main content */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-5 py-6 sm:px-8 lg:grid-cols-2">

          {/* Left section */}
          <motion.section
            variants={container}
            initial="hidden"
            animate="show"
            className="hidden lg:block"
          >
            <motion.div
              variants={item}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[2px] text-zinc-200 backdrop-blur-sm"
            >
              <Flame size={15} className="text-yellow-400" />
              No Excuses
            </motion.div>

            <h1 className="text-6xl font-black uppercase leading-[0.95] tracking-tight xl:text-7xl">
              <motion.span variants={item} className="block">
                Train Hard.
              </motion.span>

              <motion.span
                variants={item}
                className="block text-yellow-400"
              >
                Stay Strong.
              </motion.span>

              <motion.span
                variants={item}
                className="block"
              >
                Be Unstoppable.
              </motion.span>
            </h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-md text-base leading-7 text-zinc-300"
            >
              Har rep count karta hai. Login karo aur apni fitness
              journey wahin se shuru karo jahan chhodi thi.
            </motion.p>

            <motion.div
              variants={item}
              className="mt-8 grid max-w-xl grid-cols-3 gap-3"
            >
              {highlights.map(({ icon: Icon, title, text }) => (
                <motion.div
                  key={title}
                  whileHover={{ y: -6 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition-colors hover:border-yellow-400/50"
                >
                  <Icon
                    size={24}
                    className="mb-3 text-yellow-400"
                  />

                  <p className="text-sm font-bold uppercase">
                    {title}
                  </p>

                  <p className="mt-1 text-xs text-zinc-400">
                    {text}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.section>

          {/* Login card */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative mx-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-zinc-950/60 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-6 lg:mr-0"
          >
            {/* Yellow top accent */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />

            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
            >
              {/* Heading */}
              <motion.div variants={item} className="mb-7">
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Welcome Back
                </h2>

                <p className="mt-1.5 text-sm text-zinc-300">
                  Sign in karo aur aaj ka workout start karo.
                </p>
              </motion.div>

              {/* Login form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4"
              >
                {/* Email */}
                <motion.div variants={item}>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-300"
                  >
                    Email Address
                  </label>

                  <div className="group relative">
                    <Mail
                      size={18}
                      className={iconClass}
                    />

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={!!errors.email}
                      {...register("email")}
                      className={`${inputClass} pr-4`}
                    />
                  </div>

                  {errors.email && (
                    <motion.p
                      initial={{ x: -8 }}
                      animate={{ x: [-8, 8, -5, 5, 0] }}
                      className="mt-1.5 text-xs font-medium text-red-400"
                    >
                      {errors.email.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Password */}
                <motion.div variants={item}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-300"
                    >
                      Password
                    </label>

                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-yellow-400 transition hover:text-yellow-300 hover:underline"
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  <div className="group relative">
                    <LockKeyhole
                      size={18}
                      className={iconClass}
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      aria-invalid={!!errors.password}
                      {...register("password")}
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-yellow-400"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <motion.p
                      initial={{ x: -8 }}
                      animate={{ x: [-8, 8, -5, 5, 0] }}
                      className="mt-1.5 text-xs font-medium text-red-400"
                    >
                      {errors.password.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Submit button */}
                <motion.div variants={item}>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{
                      scale: isSubmitting ? 1 : 1.02,
                    }}
                    whileTap={{
                      scale: isSubmitting ? 1 : 0.97,
                    }}
                    className="group relative mt-2 flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-yellow-400 py-3 text-sm font-bold uppercase tracking-wider text-black shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/30 transition-all duration-700 group-hover:left-[120%]" />

                    {isSubmitting ? (
                      <>
                        <Loader2
                          size={19}
                          className="animate-spin"
                        />
                        Logging in...
                      </>
                    ) : (
                      <>
                        Let's Lift

                        <ArrowRight
                          size={19}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </form>

              {/* Google login */}
              <motion.div variants={item} className="mt-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/10" />

                  <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                    Or continue with
                  </span>

                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={(credentialResponse) => {
                      if (credentialResponse.credential) {
                        handleGoogleSuccess(
                          credentialResponse.credential
                        );
                      } else {
                        toast.error(
                          "Google authentication failed."
                        );
                      }
                    }}
                    onError={() => {
                      toast.error(
                        "Google login failed. Please try again."
                      );
                    }}
                    theme="filled_black"
                    shape="pill"
                    size="large"
                    text="continue_with"
                    width="320"
                  />
                </div>
              </motion.div>

              {/* Signup link */}
              <motion.p
                variants={item}
                className="mt-6 text-center text-sm text-zinc-400"
              >
                Don&apos;t have an account?{" "}

                <Link
                  href="/signup"
                  className="font-bold text-yellow-400 underline-offset-4 transition hover:text-yellow-300 hover:underline"
                >
                  Create Account
                </Link>
              </motion.p>

              {/* Security message */}
              <motion.div
                variants={item}
                className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-xs text-zinc-400"
              >
                <ShieldCheck
                  size={15}
                  className="text-yellow-400"
                />

                Your account is protected with secure authentication.
              </motion.div>
            </motion.div>
          </motion.section>
        </div>

        {/* Footer */}
        <footer className="relative z-10 pb-3 text-center text-xs text-zinc-400">
          © ZenGym. All rights reserved.
        </footer>
      </main>
    </MotionConfig>
  );
}
