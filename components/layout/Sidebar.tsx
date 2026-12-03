
"use client";

import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CreditCard,
  Settings,
  UserCheck,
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
        {/* Dashboard */}
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname === "/dashboard"
              ? "bg-emerald-900 text-white"
              : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <LayoutDashboard size={20} />
          Dashboard
        </Link>

        {/* Members */}
        <Link
          href="/dashboard/members"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname.startsWith("/dashboard/members")
              ? "bg-emerald-900 text-white"
              : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <Users size={20} />
          Members
        </Link>

        {/* Users */}
        <Link
          href="/dashboard/users"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname.startsWith("/dashboard/users")
              ? "bg-emerald-900 text-white"
              : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <Users size={20} />
          Users
        </Link>

        {/* Trainers */}
        <Link
          href="/dashboard/trainers"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname.startsWith("/dashboard/trainers")
              ? "bg-emerald-900 text-white"
              : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <Dumbbell size={20} />
          Trainers
        </Link>

        {/* Memberships */}
        <Link
          href="/dashboard/memberships"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname.startsWith("/dashboard/memberships")
              ? "bg-emerald-900 text-white"
              : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <CreditCard size={20} />
          Memberships
        </Link>

          {/* Roles & Permissions */}
        <Link
          href="/dashboard/roles"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname.startsWith("/dashboard/roles")
              ? "bg-emerald-900 text-white"
              : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <UserCheck size={20} />
          Roles & Permissions
        </Link>


        {/* Settings */}
        <Link
          href="/dashboard/settings"
          className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
            pathname.startsWith("/dashboard/settings")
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
