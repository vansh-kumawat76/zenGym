
"use client";

import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import signupSchema from "@/lib/validations/signupSchema";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { z } from "zod";
import { motion, MotionConfig, useAnimate } from "motion/react";
import cloudinaryImages from "@/lib/cloudinary-images";
import { Turnstile } from "@marsidev/react-turnstile";

type SignupFormData = z.infer<typeof signupSchema>;

const BG_IMAGE = cloudinaryImages.about.signup;

/* Icons */

const Icon = ({
  children,
  className = "h-[18px] w-[18px]",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {children}
  </svg>
);

const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
);

const MailIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icon>
);

const PhoneIcon = () => (
  <Icon>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </Icon>
);

const LockIcon = () => (
  <Icon>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
);

const EyeIcon = () => (
  <Icon>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

const EyeOffIcon = () => (
  <Icon>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6A17.3 17.3 0 0 0 2 12s3.5 7 10 7a10.6 10.6 0 0 0 5.4-1.4" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Icon>
);

const DumbbellIcon = () => (
  <Icon className="h-5 w-5">
    <path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" />
  </Icon>
);

/* Helpers */

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-300">
        {label}
      </label>

      <div className="group relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-zinc-400 group-focus-within:text-yellow-400">
          {icon}
        </span>
        {children}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-black/40 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:bg-black/60 focus:ring-4 ${
    hasError
      ? "border-red-500/70 focus:ring-red-500/15"
      : "border-white/15 focus:border-yellow-400 focus:ring-yellow-400/15"
  }`;

function getStrength(pwd: string) {
  let score = 0;

  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  const labels = [
    "Too weak",
    "Weak",
    "Okay",
    "Strong",
    "Beast mode 💪",
  ];

  const colors = [
    "bg-zinc-700",
    "bg-red-500",
    "bg-amber-500",
    "bg-yellow-400",
    "bg-emerald-500",
  ];

  return {
    score,
    label: labels[score],
    color: colors[score],
  };
}

/* PAGE */

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");

  const [scope, animate] = useAnimate();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const password = watch("password") ?? "";
  const strength = getStrength(password);

  // Error aane par card shake hoga
  const shake = () => {
    if (scope.current) {
      animate(
        scope.current,
        { x: [0, -10, 10, -6, 6, 0] },
        { duration: 0.4 }
      );
    }
  };

  /* Signup Submit */

  const onSubmit = async (data: SignupFormData) => {
    if (!captchaToken) {
      toast.error("Please complete CAPTCHA verification.");
      return;
    }

    try {
      const response = await api.post("/api/auth/signup", {
        ...data,
        captchaToken,
      });

      toast.success(
        response.data.message || "Account created successfully!"
      );

      reset();
      setCaptchaToken("");
    } catch (error) {
      shake();

      if (isAxiosError(error)) {
        const responseData = error.response?.data;

        if (responseData?.errors?.email?.length) {
          setError("email", {
            type: "server",
            message: responseData.errors.email[0],
          });
        }

        toast.error(
          responseData?.message ||
            "Unable to create account. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-zinc-950 text-white">
        <style>{`
          html, body {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          html::-webkit-scrollbar,
          body::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Background */}

        <div
          className="fixed inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${BG_IMAGE}")` }}
        />

        <div className="fixed inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40" />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-4">

          {/* Logo */}

          <header className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-yellow-400 text-black">
              <DumbbellIcon />
            </div>

            <span className="text-xl font-black tracking-tight">
              ZEN<span className="text-yellow-400">GYM</span>
            </span>
          </header>

          <main className="grid flex-1 items-center gap-12 py-4 lg:grid-cols-2">

            {/* Left Section */}

            <motion.section
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
              className="hidden lg:block"
            >
              <h1 className="text-7xl font-black uppercase leading-[0.95] tracking-tight">
                No Excuses.
                <br />
                <span className="text-yellow-400">
                  Just Results.
                </span>
              </h1>

              <p className="mt-6 max-w-md text-lg text-zinc-300">
                Expert trainers, personalised plans and a community
                that pushes you every single day.
              </p>
            </motion.section>

            {/* Signup Card */}

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mx-auto w-full max-w-lg lg:mr-0"
            >
              <div
                ref={scope}
                className="rounded-3xl border border-white/15 bg-zinc-950/60 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-6"
              >
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Create your account
                </h2>

                <p className="mt-1.5 text-sm text-zinc-300">
                  Takes 30 seconds. Let&apos;s get you moving.
                </p>

                <form
                  onSubmit={handleSubmit(onSubmit, shake)}
                  noValidate
                  className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
                >

                  {/* Name */}

                  <Field
                    label="Full Name"
                    icon={<UserIcon />}
                    error={errors.name?.message}
                  >
                    <input
                      type="text"
                      placeholder="John Doe"
                      autoComplete="name"
                      {...register("name")}
                      className={inputClass(!!errors.name)}
                    />
                  </Field>

                  {/* Phone */}

                  <Field
                    label="Phone"
                    icon={<PhoneIcon />}
                    error={errors.phone?.message}
                  >
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      autoComplete="tel"
                      {...register("phone")}
                      className={inputClass(!!errors.phone)}
                    />
                  </Field>

                  {/* Email */}

                  <div className="sm:col-span-2">
                    <Field
                      label="Email"
                      icon={<MailIcon />}
                      error={errors.email?.message}
                    >
                      <input
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        {...register("email")}
                        className={inputClass(!!errors.email)}
                      />
                    </Field>
                  </div>

                  {/* Password */}

                  <div className="sm:col-span-2">
                    <Field
                      label="Password"
                      icon={<LockIcon />}
                      error={errors.password?.message}
                    >
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a strong password"
                        autoComplete="new-password"
                        {...register("password")}
                        className={`${inputClass(!!errors.password)} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword((p) => !p)
                        }
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-yellow-400"
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </Field>

                    {password.length > 0 && (
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex flex-1 gap-1">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded-full ${
                                i < strength.score
                                  ? strength.color
                                  : "bg-white/15"
                              }`}
                            />
                          ))}
                        </div>

                        <span className="w-24 text-right text-[11px] text-zinc-300">
                          {strength.label}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}

                  <div className="sm:col-span-2">
                    <Field
                      label="Confirm Password"
                      icon={<LockIcon />}
                      error={errors.confirmPassword?.message}
                    >
                      <input
                        type={showConfirm ? "text" : "password"}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        {...register("confirmPassword")}
                        className={`${inputClass(!!errors.confirmPassword)} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirm((p) => !p)
                        }
                        aria-label={
                          showConfirm ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-yellow-400"
                      >
                        {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </Field>
                  </div>

                  {/* Cloudflare CAPTCHA */}

                  <div className="sm:col-span-2 flex justify-center">
                    <Turnstile
                      siteKey={
                        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!
                      }
                      onSuccess={(token) => setCaptchaToken(token)}
                      onExpire={() => setCaptchaToken("")}
                      onError={() => {
                        setCaptchaToken("");
                        toast.error(
                          "CAPTCHA verification failed. Please try again."
                        );
                      }}
                    />
                  </div>

                  {/* Submit */}

                  <motion.button
                    type="submit"
                    disabled={isSubmitting || !captchaToken}
                    whileHover={{
                      scale:
                        isSubmitting || !captchaToken ? 1 : 1.02,
                    }}
                    whileTap={{
                      scale:
                        isSubmitting || !captchaToken ? 1 : 0.97,
                    }}
                    className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-yellow-400 py-3 text-sm font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2"
                  >
                    {isSubmitting && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    )}

                    {isSubmitting
                      ? "Creating Account..."
                      : "Create Account"}
                  </motion.button>

                </form>

                <p className="mt-4 text-center text-sm text-zinc-400">
                  Already have an account?{" "}
                  <a
                    href="/login"
                    className="font-semibold text-yellow-400 hover:underline"
                  >
                    Login
                  </a>
                </p>
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
