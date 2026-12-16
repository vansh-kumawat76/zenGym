
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowLeft,
  Check,
  Dumbbell,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import api from "@/lib/axios";
import cloudinaryImages from "@/lib/cloudinary-images";

const BG_IMAGE = cloudinaryImages.about.image;

const steps = [
  {
    label: "Email",
    icon: Mail,
    title: "Forgot Password?",
    text: "Enter your registered email to receive a password reset OTP.",
  },
  {
    label: "OTP",
    icon: KeyRound,
    title: "Verify OTP",
    text: "Enter the 6-digit OTP sent to your email.",
  },
  {
    label: "Reset",
    icon: LockKeyhole,
    title: "New Password",
    text: "Set a strong new password and get back to training.",
  },
];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-500 hover:border-yellow-400/40 focus:border-yellow-400 focus:bg-black/60 focus:ring-4 focus:ring-yellow-400/10 disabled:opacity-60";

const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-300";

const buttonClass =
  "group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-yellow-400 py-4 text-sm font-black uppercase tracking-widest text-black shadow-lg shadow-yellow-400/10 transition hover:bg-yellow-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const formMotion = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.35 },
};

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [loginHref, setLoginHref] = useState("/login");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const portal = params.get("portal");

    setLoginHref(
      portal === "admin" ? "/dashboard-login" : "/login"
    );
  }, []);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const step = otpVerified ? 2 : otpSent ? 1 : 0;
  const { icon: StepIcon, title, text } = steps[step];

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (isAxiosError(error)) {
      return error.response?.data?.message || fallback;
    }

    return fallback;
  };

  const sendOtp = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/api/auth/forgot-password", {
        email: email.trim(),
      });

      toast.success(data.message);
      setOtpSent(true);
      setOtp("");
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendOtp();
  };

  const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/api/auth/verify-otp", {
        email,
        otp,
      });

      setResetToken(data.resetToken);
      toast.success(data.message);
      setOtpVerified(true);
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Unable to verify OTP. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Please fill in both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!resetToken) {
      toast.error("Please verify your OTP first.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/api/auth/reset-password", {
        email,
        resetToken,
        password,
        confirmPassword,
      });

      toast.success(
        "Password reset successfully. Please login with your new password."
      );

      setPassword("");
      setConfirmPassword("");
      setOtp("");
      setResetToken("");
      setOtpSent(false);
      setOtpVerified(false);
      setEmail("");

      router.replace(loginHref);
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Unable to reset password. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 z-50 flex overflow-y-auto bg-zinc-950 p-4 text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div
          className="fixed inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${BG_IMAGE}")` }}
        />

        <div className="fixed inset-0 bg-gradient-to-br from-black/90 via-black/70 to-black/85" />
        <div className="fixed inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/50" />

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative m-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-zinc-950/60 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />

          {/* Logo */}
          <Link href="/" className="flex items-center justify-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-black shadow-lg shadow-yellow-400/20">
              <Dumbbell size={23} strokeWidth={2.5} />
            </span>

            <span className="text-xl font-black tracking-wider">
              ZEN<span className="text-yellow-400">GYM</span>
            </span>
          </Link>

          {/* Step Indicator */}
          <ol className="mt-7 grid grid-cols-3 gap-2">
            {steps.map(({ label }, index) => (
              <li
                key={label}
                aria-current={index === step ? "step" : undefined}
              >
                <div
                  className={`h-1.5 rounded-full transition-colors duration-500 ${
                    index <= step ? "bg-yellow-400" : "bg-white/15"
                  }`}
                />

                <p
                  className={`mt-2 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider ${
                    index <= step ? "text-yellow-400" : "text-zinc-500"
                  }`}
                >
                  {index < step && <Check size={12} />}
                  {label}
                </p>
              </li>
            ))}
          </ol>

          {/* Heading */}
          <motion.div key={`head-${step}`} {...formMotion} className="mt-7">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-yellow-400/20 bg-yellow-400/10 text-yellow-400">
              <StepIcon size={26} />
            </span>

            <h1 className="mt-4 text-center text-3xl font-black uppercase italic tracking-tight">
              {title}
            </h1>

            <p className="mt-2 text-center text-sm text-zinc-400">
              {text}
            </p>
          </motion.div>

          {/* Step 1: Send OTP */}
          {step === 0 && (
            <motion.form
              key="email"
              {...formMotion}
              onSubmit={handleSubmit}
              className="mt-6 space-y-4"
            >
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClass}
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </motion.form>
          )}

          {/* Step 2: Verify OTP */}
          {step === 1 && (
            <motion.form
              key="otp"
              {...formMotion}
              onSubmit={handleVerifyOtp}
              className="mt-6 space-y-4"
            >
              <p className="break-all text-center text-sm font-semibold text-yellow-400">
                {email}
              </p>

              <div>
                <label htmlFor="otp" className={labelClass}>
                  Enter OTP
                </label>

                <input
                  id="otp"
                  type="text"
                  name="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="••••••"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  required
                  className={`${inputClass} text-center !text-2xl font-bold tracking-[0.6em]`}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClass}
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? "Please wait..." : "Verify OTP"}
              </button>

              <div className="flex justify-between text-xs font-semibold text-zinc-400">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                  }}
                  className="transition hover:text-yellow-400 disabled:opacity-60"
                >
                  Change Email
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={sendOtp}
                  className="transition hover:text-yellow-400 disabled:opacity-60"
                >
                  Resend OTP
                </button>
              </div>
            </motion.form>
          )}

          {/* Step 3: Reset Password */}
          {step === 2 && (
            <motion.form
              key="reset"
              {...formMotion}
              onSubmit={handleResetPassword}
              className="mt-6 space-y-4"
            >
              <div>
                <label htmlFor="password" className={labelClass}>
                  New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={`${inputClass} pl-11 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 transition hover:text-yellow-400"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400"
                  />

                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClass}
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? "Resetting Password..." : "Reset Password"}
              </button>
            </motion.form>
          )}

          {/* Footer */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <Link
              href={loginHref}
              className="flex items-center justify-center gap-2 text-sm font-semibold text-zinc-300 transition hover:text-yellow-400"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-zinc-500">
              <ShieldCheck size={15} className="text-yellow-400" />
              Secure password recovery
            </p>
          </div>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
