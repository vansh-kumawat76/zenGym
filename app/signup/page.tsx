"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import signupSchema from "@/lib/validations/signupSchema";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";
import { z } from "zod";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useAnimate,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  animate as animateValue,
  type Variants,
} from "motion/react";

type SignupFormData = z.infer<typeof signupSchema>;

/* ================================================================== */
/* THEMES — color badalna ho to bas DEFAULT_THEME change karo          */
/* ================================================================== */
const THEMES = {
  volt: {
    name: "Volt",
    accent: "#a3e635", // neon lime
    accent2: "#10b981", // emerald
    glow: "rgba(163,230,53,0.30)",
    soft: "rgba(163,230,53,0.12)",
    onAccent: "#0a0a0a",
  },
  electric: {
    name: "Electric",
    accent: "#a855f7", // violet
    accent2: "#ec4899", // pink
    glow: "rgba(168,85,247,0.32)",
    soft: "rgba(168,85,247,0.14)",
    onAccent: "#ffffff",
  },
  ice: {
    name: "Ice",
    accent: "#0ea5e9", // sky
    accent2: "#6366f1", // indigo
    glow: "rgba(14,165,233,0.32)",
    soft: "rgba(14,165,233,0.14)",
    onAccent: "#ffffff",
  },
} as const;

type ThemeKey = keyof typeof THEMES;
const DEFAULT_THEME: ThemeKey = "volt";

const gradBg: CSSProperties = {
  backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent2))",
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ================================================================== */
/* BACKGROUND IMAGES — apni images Next.js ke `public/images/` folder  */
/* mein daalo aur yahan naam likho                                     */
/* ================================================================== */
const HERO_BG_IMAGE = "/images/gym-bg.jpg"; // poore page ka background
const MODAL_BG_IMAGE = "/images/gym-modal.jpg"; // modal ke left panel ka background

/* ================================================================== */
/* Icons (inline SVG — koi package install nahi)                       */
/* ================================================================== */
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
const CloseIcon = () => (
  <Icon className="h-5 w-5">
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);
const CheckIcon = () => (
  <Icon className="h-3.5 w-3.5">
    <path d="m5 12 5 5L20 7" />
  </Icon>
);
const DumbbellIcon = ({ className = "h-6 w-6" }: { className?: string }) => (
  <Icon className={className}>
    <path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" />
  </Icon>
);
const ArrowIcon = () => (
  <Icon>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

/* ================================================================== */
/* Static data                                                         */
/* ================================================================== */
const ROTATING_WORDS = ["STRONGEST", "FITTEST", "FEARLESS", "BEST"];

const PERKS = [
  "Personal trainer guidance",
  "Custom workout & diet plans",
  "24/7 gym access",
  "Progress tracking dashboard",
];

const STATS = [
  { to: 5, suffix: "K+", label: "Active Members" },
  { to: 50, suffix: "+", label: "Expert Trainers" },
  { to: 24, suffix: "/7", label: "Open Access" },
];

const MARQUEE = ["STRENGTH", "CARDIO", "HIIT", "CROSSFIT", "YOGA", "BOXING", "POWERLIFTING", "ZUMBA"];

// Deterministic values (Math.random nahi — warna Next.js hydration error)
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  top: (i * 53) % 100,
  size: 2 + (i % 3),
  duration: 6 + (i % 5),
  delay: (i % 7) * 0.6,
}));

const CONFETTI = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const dist = 90 + (i % 4) * 28;
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    rotate: (i * 47) % 360,
    color: i % 3 === 0 ? "var(--accent)" : i % 3 === 1 ? "var(--accent2)" : "#ffffff",
  };
});

const fieldVariant: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.4 } },
};

/* ================================================================== */
/* Small animated components                                           */
/* ================================================================== */

/** Number 0 se count-up hota hai jab screen par aata hai */
function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animateValue(0, to, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

/** Mouse ke paas aate hi button mouse ki taraf khinchta hai */
function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 200, damping: 15 });
  const y = useSpring(0, { stiffness: 200, damping: 15 });

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.3);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Heading ka badalta hua word (STRONGEST → FITTEST → ...) */
function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % ROTATING_WORDS.length),
      2200
    );
    return () => clearInterval(id);
  }, []);

  return (
    <span className="relative block h-[1.05em] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.span
          key={ROTATING_WORDS[index]}
          initial={{ y: "100%", opacity: 0, filter: "blur(8px)" }}
          animate={{
            y: "0%",
            opacity: 1,
            filter: "blur(0px)",
            backgroundPosition: ["0% 50%", "200% 50%"],
          }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(8px)" }}
          transition={{
            y: { duration: 0.5, ease: EASE },
            opacity: { duration: 0.4 },
            filter: { duration: 0.4 },
            backgroundPosition: { duration: 3, repeat: Infinity, ease: "linear" },
          }}
          className="block bg-clip-text leading-none text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--accent), var(--accent2), #ffffff, var(--accent))",
            backgroundSize: "200% auto",
          }}
        >
          {ROTATING_WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Input wrapper — icon + label + animated error + focus underline */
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
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-400">
        {label}
      </label>

      <div className="group relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-zinc-500 transition-colors duration-300 group-focus-within:text-[var(--accent)]">
          {icon}
        </span>
        {children}
        {/* focus par neeche se glowing line slide hoti hai */}
        <span
          className="pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] origin-left scale-x-0 rounded-full transition-transform duration-500 group-focus-within:scale-x-100"
          style={gradBg}
        />
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0, x: -6 }}
            animate={{ opacity: 1, height: "auto", x: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1.5 text-xs font-medium text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-zinc-900/70 py-3 pl-11 pr-4 text-sm text-white placeholder:text-zinc-600 outline-none transition-all duration-300 focus:bg-zinc-900 focus:ring-4 ${
    hasError
      ? "border-red-500/70 focus:border-red-500 focus:ring-red-500/15"
      : "border-zinc-800 hover:border-zinc-700 focus:border-[var(--accent)] focus:ring-[var(--soft)]"
  }`;

function getStrength(pwd: string) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ["Too weak", "Weak", "Okay", "Strong", "Beast mode 💪"];
  const colors = ["bg-zinc-700", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"];
  return { score, label: labels[score], color: colors[score] };
}

/* ================================================================== */
/* PAGE                                                                */
/* ================================================================== */
export default function SignupPage() {
  const [themeKey, setThemeKey] = useState<ThemeKey>(DEFAULT_THEME);
  const [isOpen, setIsOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const theme = THEMES[themeKey];
  const themeVars = {
    "--accent": theme.accent,
    "--accent2": theme.accent2,
    "--glow": theme.glow,
    "--soft": theme.soft,
    "--on-accent": theme.onAccent,
  } as CSSProperties;

  // Mouse ke peeche chalne wali spotlight
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${springX}px ${springY}px, var(--glow), transparent 70%)`;

  // Error par modal shake
  const [scope, animateScope] = useAnimate();
  const shake = () => {
    if (scope.current) {
      animateScope(
        scope.current,
        { x: [0, -12, 12, -8, 8, -4, 4, 0] },
        { duration: 0.5 }
      );
    }
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const password = watch("password") ?? "";
  const strength = getStrength(password);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const onSubmit = async (data: SignupFormData) => {
    try {
      const { confirmPassword, ...signupData } = data;

      const response = await api.post("/api/auth/signup", signupData);

      toast.success(response.data.message || "Account created successfully!");

      reset();
      setSuccess(true); // success animation dikhao
    } catch (error) {
      shake();
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to create account. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={themeVars}
        onMouseMove={(e) => {
          mouseX.set(e.clientX);
          mouseY.set(e.clientY);
        }}
        className="relative min-h-screen overflow-hidden bg-[#07070a] text-white"
      >
        {/* ================= BACKGROUND ================= */}
        <div className="pointer-events-none absolute inset-0">
          {/* Background image — fade-in + slow zoom (Ken Burns effect) */}
          <motion.div
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: [1.05, 1.15, 1.05] }}
            transition={{
              opacity: { duration: 1.5, ease: "easeOut" },
              scale: { duration: 30, repeat: Infinity, ease: "easeInOut" },
            }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_BG_IMAGE})` }}
          />
          {/* Dark overlay — taaki text clearly padha jaaye */}
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(7,7,10,0.8),rgba(7,7,10,0.65),#07070a)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#07070a_85%)]" />
          {/* Theme color tint image ke upar */}
          <div
            className="absolute inset-0 opacity-20 mix-blend-color"
            style={{ background: "var(--accent)" }}
          />

          {/* Moving blobs */}
          <motion.div
            animate={{ x: [0, 120, -60, 0], y: [0, 80, 140, 0], scale: [1, 1.2, 0.9, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full opacity-30 blur-[130px]"
            style={{ background: "var(--accent)" }}
          />
          <motion.div
            animate={{ x: [0, -100, 60, 0], y: [0, -120, -40, 0], scale: [1, 0.85, 1.15, 1] }}
            transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-48 -right-40 h-[560px] w-[560px] rounded-full opacity-25 blur-[140px]"
            style={{ background: "var(--accent2)" }}
          />

          {/* Moving grid */}
          <motion.div
            animate={{ backgroundPosition: ["0px 0px", "48px 48px"] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]"
          />

          {/* Floating particles */}
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: p.size,
                height: p.size,
                background: i % 2 ? "var(--accent)" : "var(--accent2)",
                boxShadow: "0 0 10px var(--accent)",
              }}
              animate={{ y: [0, -40, 0], opacity: [0, 1, 0] }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Mouse spotlight */}
        <motion.div
          className="pointer-events-none fixed inset-0 z-0 opacity-60"
          style={{ background: spotlight }}
        />

        {/* ================= NAVBAR ================= */}
        <motion.nav
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5"
        >
          <div className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="grid h-10 w-10 place-items-center rounded-xl text-[var(--on-accent)]"
              style={{ ...gradBg, boxShadow: "0 8px 30px var(--glow)" }}
            >
              <DumbbellIcon className="h-5 w-5" />
            </motion.div>
            <span className="text-xl font-black tracking-tight">
              ZEN<span className="text-[var(--accent)] transition-colors duration-500">GYM</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="hidden rounded-lg px-4 py-2 text-sm font-medium text-zinc-300 transition hover:text-white sm:block"
            >
              Login
            </a>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--soft)]"
            >
              Join Now
            </motion.button>
          </div>
        </motion.nav>

        {/* ================= HERO ================= */}
        <main className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pb-10 pt-14 text-center sm:pt-20">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-zinc-300 backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
            </span>
            First 7 days free
          </motion.span>

          <h1 className="text-5xl font-black uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            <span className="block">
              {["FORGE", "YOUR"].map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 50, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.7, delay: 0.3 + i * 0.15, ease: EASE }}
                  className="mr-4 inline-block last:mr-0"
                >
                  {word}
                </motion.span>
              ))}
            </span>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="block"
            >
              <RotatingWord />
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 50, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.7, delay: 0.85, ease: EASE }}
              className="block"
            >
              SELF
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.05 }}
            className="mt-7 max-w-xl text-base text-zinc-400 sm:text-lg"
          >
            Expert trainers, personalised plans and a community that pushes you
            every single day. Your transformation starts here.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            className="mt-10 flex flex-col items-center gap-5 sm:flex-row"
          >
            <Magnetic>
              <motion.button
                onClick={() => setIsOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                  boxShadow: [
                    "0 0 0px var(--glow)",
                    "0 0 45px var(--glow)",
                    "0 0 0px var(--glow)",
                  ],
                }}
                transition={{ boxShadow: { duration: 2.5, repeat: Infinity } }}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl px-8 py-4 text-sm font-bold uppercase tracking-wider text-[var(--on-accent)]"
                style={gradBg}
              >
                <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Start Your Journey</span>
                <span className="relative transition-transform group-hover:translate-x-1">
                  <ArrowIcon />
                </span>
              </motion.button>
            </Magnetic>

            <a href="/login" className="text-sm font-medium text-zinc-400 transition hover:text-white">
              Already a member?{" "}
              <span className="text-[var(--accent)]">Login</span>
            </a>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4, ease: EASE }}
            className="mt-16 grid w-full max-w-2xl grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl"
          >
            {STATS.map((s) => (
              <motion.div
                key={s.label}
                whileHover={{ y: -4 }}
                className="px-4 py-5"
              >
                <p className="text-2xl font-black text-white sm:text-3xl">
                  <Counter to={s.to} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-zinc-500 sm:text-xs">
                  {s.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </main>

        {/* ================= MARQUEE ================= */}
        <div className="relative z-10 mt-6 overflow-hidden border-y border-white/10 bg-white/[0.02] py-4">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="flex w-max gap-10"
          >
            {[...MARQUEE, ...MARQUEE].map((w, i) => (
              <span
                key={i}
                className="flex items-center gap-10 text-lg font-black tracking-widest text-zinc-700"
              >
                {w}
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              </span>
            ))}
          </motion.div>
        </div>

        {/* ================= THEME SWITCHER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900/80 px-3 py-2 backdrop-blur-xl"
        >
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Theme
          </span>
          {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
            <motion.button
              key={key}
              title={THEMES[key].name}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setThemeKey(key)}
              className={`h-6 w-6 rounded-full ring-2 ring-offset-2 ring-offset-zinc-900 transition ${
                themeKey === key ? "ring-white" : "ring-transparent"
              }`}
              style={{
                backgroundImage: `linear-gradient(135deg, ${THEMES[key].accent}, ${THEMES[key].accent2})`,
              }}
            />
          ))}
        </motion.div>

        {/* ================= SIGNUP MODAL ================= */}
        <AnimatePresence onExitComplete={() => setSuccess(false)}>
          {isOpen && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="signup-title"
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.85, y: 60, rotateX: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                transition={{ type: "spring", damping: 24, stiffness: 260 }}
                style={{ transformPerspective: 1200 }}
                className="my-auto w-full max-w-4xl"
              >
                <div
                  ref={scope}
                  className="relative grid overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 shadow-2xl shadow-black/70 lg:grid-cols-[0.9fr_1.1fr]"
                >
                  {/* Animated gradient border glow */}
                  <motion.div
                    className="pointer-events-none absolute -inset-px rounded-3xl opacity-40"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    style={{
                      background:
                        "conic-gradient(from 0deg, transparent 70%, var(--accent) 85%, transparent 100%)",
                      maskImage: "linear-gradient(#000,#000)",
                      filter: "blur(20px)",
                    }}
                  />

                  {/* Close */}
                  <motion.button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close"
                    whileHover={{ rotate: 90, scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-zinc-900/80 text-zinc-400 transition-colors hover:border-[var(--accent)] hover:text-white"
                  >
                    <CloseIcon />
                  </motion.button>

                  {/* -------- Left brand panel -------- */}
                  <div
                    className="relative hidden overflow-hidden p-8 text-[var(--on-accent)] lg:flex lg:flex-col lg:justify-between"
                    style={gradBg}
                  >
                    {/* Panel background image — gradient ke saath blend */}
                    <motion.div
                      initial={{ scale: 1.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.45 }}
                      transition={{ duration: 1.2, ease: EASE }}
                      className="absolute inset-0 bg-cover bg-center grayscale mix-blend-multiply"
                      style={{ backgroundImage: `url(${MODAL_BG_IMAGE})` }}
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.4),transparent)]" />

                    {/* pulsing rings */}
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-black/15"
                        animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                        transition={{ duration: 4, repeat: Infinity, delay: i * 1.3, ease: "easeOut" }}
                      />
                    ))}
                    <motion.div
                      className="absolute -bottom-6 right-2 opacity-20"
                      animate={{ rotate: [-25, -10, -25], y: [0, -14, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <DumbbellIcon className="h-44 w-44" />
                    </motion.div>

                    <div className="relative">
                      <motion.div
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", delay: 0.2 }}
                        className="grid h-12 w-12 place-items-center rounded-2xl bg-black/20 backdrop-blur"
                      >
                        <DumbbellIcon />
                      </motion.div>
                      <motion.h2
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="mt-6 text-3xl font-black uppercase leading-tight"
                      >
                        No Excuses.
                        <br />
                        Just Results.
                      </motion.h2>
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.8 }}
                        transition={{ delay: 0.45 }}
                        className="mt-3 text-sm"
                      >
                        Join the squad and start your fitness journey today.
                      </motion.p>
                    </div>

                    <ul className="relative mt-8 space-y-3">
                      {PERKS.map((perk, i) => (
                        <motion.li
                          key={perk}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + i * 0.1 }}
                          className="flex items-center gap-3 text-sm font-semibold"
                        >
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", delay: 0.6 + i * 0.1 }}
                            className="grid h-6 w-6 place-items-center rounded-full bg-black/25"
                          >
                            <CheckIcon />
                          </motion.span>
                          {perk}
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  {/* -------- Right side: form / success -------- */}
                  <div className="relative">
                    <AnimatePresence mode="wait">
                      {!success ? (
                        <motion.form
                          key="form"
                          onSubmit={handleSubmit(onSubmit, shake)}
                          noValidate
                          exit={{ opacity: 0, x: 40, filter: "blur(6px)" }}
                          transition={{ duration: 0.3 }}
                          className="p-6 sm:p-8"
                        >
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                            className="mb-6 pr-10"
                          >
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                              Get started
                            </p>
                            <h2 id="signup-title" className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                              Create your account
                            </h2>
                            <p className="mt-1.5 text-sm text-zinc-400">
                              Takes 30 seconds. Let&apos;s get you moving.
                            </p>
                          </motion.div>

                          <motion.div
                            initial="hidden"
                            animate="show"
                            variants={{
                              hidden: {},
                              show: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } },
                            }}
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                          >
                            <motion.div variants={fieldVariant}>
                              <Field label="Full Name" icon={<UserIcon />} error={errors.name?.message}>
                                <input
                                  type="text"
                                  placeholder="John Doe"
                                  autoComplete="name"
                                  {...register("name")}
                                  className={inputClass(!!errors.name)}
                                />
                              </Field>
                            </motion.div>

                            <motion.div variants={fieldVariant}>
                              <Field label="Phone" icon={<PhoneIcon />} error={errors.phone?.message}>
                                <input
                                  type="tel"
                                  placeholder="98765 43210"
                                  autoComplete="tel"
                                  {...register("phone")}
                                  className={inputClass(!!errors.phone)}
                                />
                              </Field>
                            </motion.div>

                            <motion.div variants={fieldVariant} className="sm:col-span-2">
                              <Field label="Email" icon={<MailIcon />} error={errors.email?.message}>
                                <input
                                  type="email"
                                  placeholder="you@example.com"
                                  autoComplete="email"
                                  {...register("email")}
                                  className={inputClass(!!errors.email)}
                                />
                              </Field>
                            </motion.div>

                            <motion.div variants={fieldVariant} className="sm:col-span-2">
                              <Field label="Password" icon={<LockIcon />} error={errors.password?.message}>
                                <input
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Create a strong password"
                                  autoComplete="new-password"
                                  {...register("password")}
                                  className={`${inputClass(!!errors.password)} pr-11`}
                                />
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => setShowPassword((p) => !p)}
                                  aria-label={showPassword ? "Hide password" : "Show password"}
                                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-zinc-500 transition-colors hover:text-[var(--accent)]"
                                >
                                  <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                      key={showPassword ? "off" : "on"}
                                      initial={{ opacity: 0, rotate: -90 }}
                                      animate={{ opacity: 1, rotate: 0 }}
                                      exit={{ opacity: 0, rotate: 90 }}
                                      transition={{ duration: 0.15 }}
                                      className="block"
                                    >
                                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                    </motion.span>
                                  </AnimatePresence>
                                </motion.button>
                              </Field>

                              <AnimatePresence>
                                {password.length > 0 && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-2 flex items-center gap-3"
                                  >
                                    <div className="flex flex-1 gap-1">
                                      {[0, 1, 2, 3].map((i) => (
                                        <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800">
                                          <motion.div
                                            initial={false}
                                            animate={{ width: i < strength.score ? "100%" : "0%" }}
                                            transition={{ duration: 0.35, delay: i * 0.05 }}
                                            className={`h-full ${strength.color}`}
                                          />
                                        </div>
                                      ))}
                                    </div>
                                    <motion.span
                                      key={strength.label}
                                      initial={{ opacity: 0, y: 4 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      className="w-24 text-right text-[11px] font-medium text-zinc-400"
                                    >
                                      {strength.label}
                                    </motion.span>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>

                            <motion.div variants={fieldVariant} className="sm:col-span-2">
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
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => setShowConfirm((p) => !p)}
                                  aria-label={showConfirm ? "Hide password" : "Show password"}
                                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-zinc-500 transition-colors hover:text-[var(--accent)]"
                                >
                                  {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                                </motion.button>
                              </Field>
                            </motion.div>

                            <motion.div variants={fieldVariant} className="pt-2 sm:col-span-2">
                              <motion.button
                                type="submit"
                                disabled={isSubmitting}
                                whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                                whileTap={{ scale: isSubmitting ? 1 : 0.97 }}
                                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3.5 text-sm font-bold uppercase tracking-wider text-[var(--on-accent)] disabled:cursor-not-allowed disabled:opacity-70"
                                style={{ ...gradBg, boxShadow: "0 10px 30px var(--glow)" }}
                              >
                                <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] transition-transform duration-700 group-hover:translate-x-full" />
                                <AnimatePresence mode="wait" initial={false}>
                                  {isSubmitting ? (
                                    <motion.span
                                      key="loading"
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -10 }}
                                      className="relative flex items-center gap-2"
                                    >
                                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                      Creating Account...
                                    </motion.span>
                                  ) : (
                                    <motion.span
                                      key="idle"
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -10 }}
                                      className="relative flex items-center gap-2"
                                    >
                                      Create Account
                                      <span className="transition-transform group-hover:translate-x-1">
                                        <ArrowIcon />
                                      </span>
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              </motion.button>
                            </motion.div>
                          </motion.div>

                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            className="mt-5 text-center text-sm text-zinc-500"
                          >
                            Already have an account?{" "}
                            <a href="/login" className="font-semibold text-[var(--accent)] hover:underline">
                              Login
                            </a>
                          </motion.p>
                        </motion.form>
                      ) : (
                        /* -------- Success state -------- */
                        <motion.div
                          key="success"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ type: "spring", damping: 18 }}
                          className="flex min-h-[520px] flex-col items-center justify-center p-8 text-center"
                        >
                          <div className="relative">
                            {/* Confetti burst */}
                            {CONFETTI.map((c, i) => (
                              <motion.span
                                key={i}
                                className="absolute left-1/2 top-1/2 h-2 w-2 rounded-sm"
                                style={{ background: c.color }}
                                initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                                animate={{ x: c.x, y: c.y, opacity: 0, scale: 1, rotate: c.rotate }}
                                transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
                              />
                            ))}

                            {/* Drawing checkmark */}
                            <motion.svg
                              viewBox="0 0 52 52"
                              className="h-24 w-24"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 200, damping: 12 }}
                            >
                              <motion.circle
                                cx="26"
                                cy="26"
                                r="24"
                                fill="none"
                                stroke="var(--accent)"
                                strokeWidth="2.5"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.6 }}
                              />
                              <motion.path
                                d="M15 27l7 7 15-15"
                                fill="none"
                                stroke="var(--accent)"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.4, delay: 0.55 }}
                              />
                            </motion.svg>
                          </div>

                          <motion.h2
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="mt-8 text-3xl font-black uppercase"
                          >
                            Welcome to the squad!
                          </motion.h2>
                          <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.95 }}
                            className="mt-2 max-w-xs text-sm text-zinc-400"
                          >
                            Your account is ready. Time to lift, sweat and level up. 🏋️
                          </motion.p>
                          <motion.button
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1.1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsOpen(false)}
                            className="mt-8 rounded-xl px-8 py-3 text-sm font-bold uppercase tracking-wider text-[var(--on-accent)]"
                            style={{ ...gradBg, boxShadow: "0 10px 30px var(--glow)" }}
                          >
                            Let&apos;s Go
                          </motion.button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
