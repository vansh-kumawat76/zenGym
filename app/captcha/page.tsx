
"use client";

import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";

import api from "@/lib/axios";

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
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/10">
          <ShieldCheck size={36} className="text-orange-500" />
        </div>

        <h1 className="text-2xl font-bold">
          Security Verification
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Before entering ZenGym, please verify that you are a human visitor.
        </p>

        <div className="my-8 flex justify-center">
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

        <button
          type="button"
          onClick={handleVerify}
          disabled={!captchaToken || loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify & Continue"
          )}
        </button>

        <p className="mt-6 text-xs text-slate-500">
          Protected by Google reCAPTCHA
        </p>
      </div>
    </main>
  );
}
