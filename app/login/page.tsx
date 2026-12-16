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
import { motion, MotionConfig, type Variants } from "motion/react";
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

type LoginFormData = z.infer<typeof loginSchema>;

// Apni photo lagani ho to use public/images/ me daalo aur yahan "/images/gym.jpg" likho
const BG_IMAGE =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const highlights = [
  { icon: Dumbbell, title: "Strength", text: "Train heavy" },
  { icon: Timer, title: "Discipline", text: "Show up daily" },
  { icon: Trophy, title: "Results", text: "Break records" },
];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/40 py-3.5 pl-12 text-sm text-white outline-none transition placeholder:text-zinc-500 hover:border-white/25 focus:border-white focus:bg-black/60 focus:ring-4 focus:ring-white/10 autofill:shadow-[inset_0_0_0_1000px_#18181b] autofill:[-webkit-text-fill-color:#fff]";

const iconClass =
  "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 transition group-focus-within:text-white";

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

      router.push("/member-dashboard");
      router.refresh();
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Unable to login. Please try again.",
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  const handleGoogleSuccess = async (credential: string) => {
    try {
      const response = await api.post("/api/auth/google", {
        credential,
      });

      toast.success(response.data.message || "Google login successful!");

      router.push("/member-dashboard");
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

        toast.error(message || "Google login failed. Please try again.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-dvh flex-col overflow-hidden bg-zinc-950 text-white">
        {/* Gym photo background with slow zoom */}
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center grayscale"
          style={{ backgroundImage: `url(${BG_IMAGE})` }}
          initial={{ scale: 1 }}
          animate={{ scale: 1.12 }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/50" />

        {/* Header */}
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: -20, scale: 1.08 }}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black"
            >
              <Dumbbell size={25} strokeWidth={2.5} />
            </motion.div>
            <div>
              <p className="text-xl font-black tracking-wider">
                ZEN<span className="text-zinc-400">GYM</span>
              </p>
              <p className="text-[10px] tracking-[3px] text-zinc-400">
                FITNESS REDEFINED
              </p>
            </div>
          </Link>

          <Link
            href="/signup"
            className="rounded-full border border-white/20 px-5 py-2 text-sm font-semibold backdrop-blur-sm transition hover:bg-white hover:text-black"
          >
            Join Now
          </Link>
        </header>

        {/* Content */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 py-6 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left side */}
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
              <Flame size={15} />
              No Excuses
            </motion.div>

            <h1 className="text-6xl font-black uppercase italic leading-[0.95] tracking-tight xl:text-7xl">
              <motion.span variants={item} className="block">
                Train Hard.
              </motion.span>
              <motion.span
                variants={item}
                className="block text-transparent [-webkit-text-stroke:2px_white]"
              >
                Stay Strong.
              </motion.span>
              <motion.span variants={item} className="block text-zinc-400">
                Be Unstoppable.
              </motion.span>
            </h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-md text-base leading-7 text-zinc-300"
            >
              Har rep count karta hai. Login karo aur apni fitness journey wahin
              se shuru karo jahan chhodi thi.
            </motion.p>

            <motion.div
              variants={item}
              className="mt-8 grid max-w-xl grid-cols-3 gap-3"
            >
              {highlights.map(({ icon: Icon, title, text }) => (
                <motion.div
                  key={title}
                  whileHover={{ y: -6 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition-colors hover:border-white/40"
                >
                  <Icon size={24} className="mb-3" />
                  <p className="text-sm font-bold uppercase">{title}</p>
                  <p className="mt-1 text-xs text-zinc-400">{text}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.section>

          {/* Login card */}
          <motion.section
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-zinc-900/70 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8 lg:mr-0"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent" />

            <motion.div variants={container} initial="hidden" animate="show">
              <motion.div variants={item} className="mb-7">
                <h2 className="text-3xl font-black uppercase italic tracking-tight">
                  Welcome Back
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Sign in karo aur aaj ka workout start karo.
                </p>
              </motion.div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-5"
              >
                {/* Email */}
                <motion.div variants={item}>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-300"
                  >
                    Email Address
                  </label>
                  <div className="group relative">
                    <Mail size={19} className={iconClass} />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email"
                      aria-invalid={!!errors.email}
                      {...register("email")}
                      className={`${inputClass} pr-4`}
                    />
                  </div>
                  {errors.email && (
                    <motion.p
                      initial={{ x: -8 }}
                      animate={{ x: [-8, 8, -5, 5, 0] }}
                      className="mt-2 text-xs font-medium text-red-400"
                    >
                      {errors.email.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Password */}
                <motion.div variants={item}>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-xs font-bold uppercase tracking-wider text-zinc-300"
                    >
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-zinc-400 transition hover:text-white"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="group relative">
                    <LockKeyhole size={19} className={iconClass} />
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
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 transition hover:text-white"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                  {errors.password && (
                    <motion.p
                      initial={{ x: -8 }}
                      animate={{ x: [-8, 8, -5, 5, 0] }}
                      className="mt-2 text-xs font-medium text-red-400"
                    >
                      {errors.password.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Submit */}
                <motion.div variants={item}>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-white py-4 text-sm font-black uppercase tracking-widest text-black shadow-lg shadow-white/10 transition disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {/* Shine effect on hover */}
                    <span className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-zinc-400/40 transition-all duration-700 group-hover:left-[120%]" />

                    {isSubmitting ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      <>
                        Let&apos;s Lift
                        <ArrowRight
                          size={19}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </form>

              <motion.div variants={item} className="mt-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    Or continue with
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={(credentialResponse) => {
                      if (credentialResponse.credential) {
                        handleGoogleSuccess(credentialResponse.credential);
                      } else {
                        toast.error("Google authentication failed.");
                      }
                    }}
                    onError={() => {
                      toast.error("Google login failed. Please try again.");
                    }}
                    theme="filled_black"
                    shape="pill"
                    size="large"
                    text="continue_with"
                    width="320"
                  />
                </div>
              </motion.div>

              <motion.p
                variants={item}
                className="mt-6 text-center text-sm text-zinc-400"
              >
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-white underline-offset-4 hover:underline"
                >
                  Create Account
                </Link>
              </motion.p>

              <motion.div
                variants={item}
                className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-xs text-zinc-500"
              >
                <ShieldCheck size={15} />
                Your account is protected with secure authentication.
              </motion.div>
            </motion.div>
          </motion.section>
        </div>

        <footer className="relative z-10 pb-3 text-center text-xs text-zinc-500">
          © ZenGym. All rights reserved.
        </footer>
      </main>
    </MotionConfig>
  );
}
