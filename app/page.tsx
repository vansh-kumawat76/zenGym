// import DashboardContent from "@/components/dashboard/DashboardContent";

// export default function DashboardPage() {
//   return <DashboardContent />;
// }


import Link from "next/link";
import { ArrowRight, Play, Dumbbell, Zap, Target } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#090b0a] text-white">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-white/10">
        <Link href="/" className="text-2xl font-black tracking-tight">
          ZEN<span className="text-emerald-400">GYM.</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          <Link href="/" className="hover:text-emerald-400">Home</Link>
          <Link href="/about" className="hover:text-emerald-400">About</Link>
          <Link href="/membership" className="hover:text-emerald-400">Membership</Link>
          <Link href="/trainers" className="hover:text-emerald-400">Trainers</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm hover:text-emerald-400">
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-emerald-400 px-5 py-3 text-sm font-bold text-black hover:bg-emerald-300 transition"
          >
            Join Now
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden px-8 py-20">

        <div className="absolute right-0 top-0 h-full w-1/2 bg-emerald-500/5 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[3px] text-emerald-400">
            <Zap size={14} />
            Redefine Your Limits
          </div>

          <h1 className="text-6xl font-black uppercase leading-[1.05] tracking-tight md:text-8xl">
            Build Your
            <br />
            <span className="text-emerald-400">Stronger</span>
            <br />
            Self.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-400">
            Train with purpose. Push beyond limits. Build a stronger body
            and a sharper mindset with ZenGym.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="flex items-center gap-3 rounded-lg bg-emerald-400 px-7 py-4 font-bold text-black transition hover:bg-emerald-300"
            >
              Start Your Journey
              <ArrowRight size={19} />
            </Link>

            <Link
              href="/about"
              className="flex items-center gap-3 rounded-lg border border-white/15 px-7 py-4 font-semibold transition hover:border-emerald-400"
            >
              <Play size={17} />
              Explore ZenGym
            </Link>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="grid grid-cols-1 gap-5 border-t border-white/10 px-8 py-12 md:grid-cols-3">
        <div className="flex items-center gap-4">
          <Dumbbell className="text-emerald-400" size={30} />
          <div>
            <h3 className="font-bold">Expert Training</h3>
            <p className="text-sm text-slate-500">Train with purpose</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Target className="text-emerald-400" size={30} />
          <div>
            <h3 className="font-bold">Clear Goals</h3>
            <p className="text-sm text-slate-500">Focus on your progress</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Zap className="text-emerald-400" size={30} />
          <div>
            <h3 className="font-bold">Real Results</h3>
            <p className="text-sm text-slate-500">Become stronger every day</p>
          </div>
        </div>
      </section>

    </main>
  );
}
