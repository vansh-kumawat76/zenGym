
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import cloudinaryImages from "@/lib/cloudinary-images";

const BG_IMAGE = cloudinaryImages.about.image;

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (isAxiosError(error)) {
      return error.response?.data?.message || fallback;
    }

    return fallback;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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

      const { data } = await api.post("/api/auth/reset-password", {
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

      router.replace("/login");
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Unable to reset password. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="fixed inset-0 z-50 flex overflow-y-auto bg-[#0b0806] p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${BG_IMAGE}")` }}
      />

      <div className="fixed inset-0 bg-black/40" />

      <div className="relative m-auto w-full max-w-md rounded-2xl border border-white/10 bg-black/65 p-6 shadow-2xl backdrop-blur-md sm:p-8">
        <h1 className="text-center text-2xl font-bold text-white">
          Forgot Password?
        </h1>

        <p className="mt-2 text-center text-sm text-stone-400">
          Enter your registered email to receive a password reset OTP.
        </p>

        {/* Send OTP */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-stone-300">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={otpSent || loading}
              required
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none focus:border-amber-400 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber-500 py-3 font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>

        {/* Verify OTP */}
        {otpSent && !otpVerified && (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-300">
                Enter OTP
              </label>

              <input
                type="text"
                name="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
                required
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-black transition hover:bg-orange-400 disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {/* Reset Password */}
        {otpVerified && (
          <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-stone-300">
                New Password
              </label>

              <input
                type="password"
                autoComplete="new-password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-stone-300">
                Confirm Password
              </label>

              <input
                type="password"
                autoComplete="new-password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-500 py-3 font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
