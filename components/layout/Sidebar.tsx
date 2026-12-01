"use client";
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CreditCard,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">
      <h1 className="text-2xl font-bold text-emerald-400 mb-10">
        ZenGym
      </h1>

      <nav className="space-y-3">
        <Link
  href="/"
className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
  pathname === "/"
    ? "bg-emerald-900 text-white"
    : "hover:bg-slate-800 text-slate-300"
}`}
>
  <LayoutDashboard size={20} />
  Dashboard
</Link>

        <Link
  href="/members"
  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
  pathname === "/members"
    ? "bg-emerald-900 text-white"
    : "hover:bg-slate-800 text-slate-300"
}`}
>
  <Users size={20} />
  Members
</Link>

<Link
  href="/users"
  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
    pathname === "/users"
      ? "bg-emerald-900 text-white"
      : "hover:bg-slate-800 text-slate-300"
  }`}
>
  <Users size={20} />
  Users
</Link>
       <Link
  href="/trainers"
className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
  pathname === "/trainers"
    ? "bg-emerald-900 text-white"
    : "hover:bg-slate-800 text-slate-300"
}`}
>
  <Dumbbell size={20} />
  Trainers
</Link>
        <Link
  href="/memberships"
className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
  pathname === "/memberships"
    ? "bg-emerald-900 text-white"
    : "hover:bg-slate-800 text-slate-300"
}`}
>
  <CreditCard size={20} />
  Memberships
</Link>

       <Link
  href="/settings"
className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
  pathname === "/settings"
    ? "bg-emerald-900 text-white"
    : "hover:bg-slate-800 text-slate-300"
}`}
>
  <Settings size={20} />
  Settings
</Link>
      </nav>
    </aside>
  );
}
