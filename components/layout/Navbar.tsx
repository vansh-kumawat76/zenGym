
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between gap-4 border-b border-white/10 px-8 py-6">
      <Link href="/" className="text-2xl font-black tracking-tight text-white">
        ZEN<span className="text-emerald-400">GYM.</span>
      </Link>

      <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
        <Link href="/" className="transition hover:text-emerald-400">Home</Link>
        <Link href="/about" className="transition hover:text-emerald-400">About</Link>
        <Link href="/membership" className="transition hover:text-emerald-400">Membership</Link>
        <Link href="/trainers" className="transition hover:text-emerald-400">Trainers</Link>
      </div>

      <div className="flex items-center gap-4">
        <Link href="/login" className="text-sm text-white transition hover:text-emerald-400">
          Login
        </Link>
        <Link
          href="/signup"
          className="rounded-lg bg-emerald-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-emerald-300"
        >
          Join Now
        </Link>
      </div>
    </nav>
  );
}
