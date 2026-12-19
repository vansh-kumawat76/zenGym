
"use client";

import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { ShieldCheck, Loader2, LockKeyhole } from "lucide-react";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";

import api from "@/lib/axios";
import cloudinaryImages from "@/lib/cloudinary-images";

export default function CaptchaPage() {
  const router = useRouter();
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!captchaToken) {
      toast.error("Please complete CAPTCHA verification.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/captcha/verify", {
        captchaToken,
      });

      if (response.data.success) {
        toast.success("Verification successful!");
        router.replace("/");
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "CAPTCHA verification failed."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }

      setCaptchaToken(null);
      recaptchaRef.current?.reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative isolate flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-slate-950 px-4 py-3 text-white">

      {/* Background */}
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${cloudinaryImages.captcha.background})`,
        }}
      />

      {/* Overlay */}
      <div className="absolute inset-0 -z-10 bg-slate-950/75" />

      {/* Ambient Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/10 blur-[120px]" />

      {/* CAPTCHA Card */}
      <div className="relative w-full max-w-md max-h-full overflow-y-auto rounded-3xl border border-white/15 bg-slate-950/70 p-5 text-center shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-7">

        {/* Top Accent */}
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-transparent via-orange-500 to-transparent" />

        {/* Icon */}
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-500/20 bg-orange-500/10">
          <ShieldCheck size={32} className="text-orange-500" />
        </div>

        {/* Heading */}
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
          ZenGym Security
        </p>

        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Security Verification
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-300">
          Welcome to ZenGym. Before accessing our website,
          please complete the verification below to confirm
          that you are a human visitor.
        </p>

        {/* Security Status */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
          <LockKeyhole size={14} className="text-orange-400" />
          Secure connection protected by Google
        </div>

        {/* Google reCAPTCHA */}
        <div className="my-5 flex justify-center">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
            onChange={(token) => setCaptchaToken(token)}
            onExpired={() => setCaptchaToken(null)}
            onErrored={() => {
              setCaptchaToken(null);
              toast.error("CAPTCHA could not load. Please try again.");
            }}
          />
        </div>

        {/* Verify Button */}
        <button
          type="button"
          onClick={handleVerify}
          disabled={!captchaToken || loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-600 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              <ShieldCheck size={19} />
              Verify & Continue
            </>
          )}
        </button>

        {/* Footer */}
        <div className="mt-5 border-t border-white/10 pt-3">
          <p className="text-xs leading-5 text-slate-500">
            Your security matters to us.
            <br />
            Protected by Google reCAPTCHA.
          </p>
        </div>
      </div>
    </main>
  );
}
