
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  Users,
  UserCog,
  Dumbbell,
  CreditCard,
  Settings,
  UserCheck,
  CalendarCheck,
  ClipboardList,
  PanelLeftClose,
  PanelLeftOpen,
  Utensils,
  TrendingUp,
  BarChart3,
  LogOut,
  Loader2,
  Mail,
  MapPin
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

// Sidebar menu
const menu = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "People",
    items: [
      { label: "Members", href: "/dashboard/members", icon: Users },
      { label: "Users", href: "/dashboard/users", icon: UserCog },
      { label: "Trainers", href: "/dashboard/trainers", icon: Dumbbell },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Memberships", href: "/dashboard/memberships", icon: CreditCard },
      { label: "Attendance", href: "/dashboard/attendance", icon: CalendarCheck },
      { label: "Workout Plans", href: "/dashboard/workout-plans", icon: ClipboardList },
      { label: "Diet Plans", href: "/dashboard/diet-plans", icon: Utensils },
      { label: "Progress Tracking", href: "/dashboard/progress", icon: TrendingUp },
      { label: "Reports & Analytics", href: "/dashboard/reports", icon: BarChart3 },
      { label: "Contact Messages", href: "/dashboard/contacts", icon: Mail },
      {label: "Franchise Locations",href: "/dashboard/franchise-locations",icon: MapPin},
    ],
  },
  {
    title: "System",
    items: [
      { label: "Roles & Permissions", href: "/dashboard/roles", icon: UserCheck },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Active menu item
  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  // Logout handler
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const response = await api.post("/api/auth/logout");

      if (response.data.success) {
        toast.success(
          response.data.message || "Logged out successfully."
        );

        router.replace("/dashboard-login");
        router.refresh();
      } else {
        toast.error(response.data.message || "Failed to logout.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 88 : 272 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="sticky top-0 h-screen shrink-0 p-3"
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950 text-white shadow-2xl">

        {/* Background glow */}
        <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-16 h-48 w-48 rounded-full bg-lime-400/10 blur-3xl" />

        {/* Logo */}
        <div
          className={`relative flex items-center gap-3 px-4 py-5 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <motion.div
            whileHover={{ rotate: -20, scale: 1.1 }}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-950 to-lime-300 text-slate-950 shadow-lg shadow-emerald-500/30"
          >
            <Dumbbell size={22} strokeWidth={2.5} />
          </motion.div>

          {!collapsed && (
            <div className="whitespace-nowrap">
              <h1 className="text-xl font-black tracking-tight">
                Zen<span className="text-emerald-400">Gym</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">
                Train · Track · Grow
              </p>
            </div>
          )}
        </div>

        {/* Menu */}
        <nav className="relative flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-3 pb-3 [scrollbar-width:none]">
          {menu.map((group) => (
            <div key={group.title}>
              {collapsed ? (
                <div className="mx-auto mb-2 h-px w-6 bg-white/10" />
              ) : (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  {group.title}
                </p>
              )}

              <ul className="space-y-1">
                {group.items.map(({ label, href, icon: Icon }) => {
                  const active = isActive(href);

                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        title={collapsed ? label : undefined}
                        aria-label={label}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-2xl p-2 text-sm font-medium transition-colors ${
                          collapsed ? "justify-center" : ""
                        } ${
                          active
                            ? "text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="active-pill"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-500/25 to-transparent"
                          />
                        )}

                        <span
                          className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-all duration-300 ${
                            active
                              ? "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/40"
                              : "bg-white/5 group-hover:-rotate-12 group-hover:bg-white/10"
                          }`}
                        >
                          <Icon size={18} />
                        </span>

                        {!collapsed && (
                          <span className="relative whitespace-nowrap transition-transform group-hover:translate-x-1">
                            {label}
                          </span>
                        )}

                        {active && !collapsed && (
                          <span className="relative ml-auto mr-1 flex items-center gap-0.5">
                            <span className="h-2 w-1 rounded-full bg-emerald-400/60" />
                            <span className="h-4 w-1 rounded-full bg-emerald-400" />
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title={collapsed ? "Logout" : undefined}
          aria-label="Logout"
          className={`relative mx-3 mb-2 flex items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${
            collapsed ? "px-2" : ""
          }`}
        >
          {loggingOut ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogOut size={18} />
          )}

          {!collapsed && (
            <span>{loggingOut ? "Logging out..." : "Logout"}</span>
          )}
        </button>

        {/* Collapse button */}
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="relative m-3 mt-0 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm text-slate-400 transition-colors hover:bg-emerald-400 hover:text-slate-950"
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}

          {!collapsed && (
            <span className="whitespace-nowrap">Collapse</span>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
