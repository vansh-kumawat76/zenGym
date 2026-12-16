
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  UserRound,
  CreditCard,
  CalendarCheck,
  Dumbbell,
  Utensils,
  ChartNoAxesCombined,
  QrCode,
  Settings,
  LogOut,
  Menu,
  X,
  Loader2,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

const menuItems = [
  { label: "My Profile", href: "/member-dashboard/profile", icon: UserRound },
  { label: "My Membership", href: "/member-dashboard/membership", icon: CreditCard },
  { label: "Attendance", href: "/member-dashboard/attendance", icon: CalendarCheck },
  { label: "Workout Plans", href: "/member-dashboard/workout-plans", icon: Dumbbell },
  { label: "Diet Plans", href: "/member-dashboard/diet-plans", icon: Utensils },
  { label: "My Progress", href: "/member-dashboard/progress", icon: ChartNoAxesCombined },
  { label: "My QR Code", href: "/member-dashboard/qr-code", icon: QrCode },
  { label: "Settings", href: "/member-dashboard/settings", icon: Settings },
];

export default function MemberDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await api.post("/api/auth/logout");
      toast.success("Logged out successfully.");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="lg:hidden h-16 px-5 flex items-center justify-between border-b border-white/10 bg-slate-900">
        <Link href="/" className="text-xl font-bold">
          Zen<span className="text-orange-500">Gym</span>
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded-lg hover:bg-white/10"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-72 bg-slate-900 border-r border-white/10 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <Link href="/" className="text-2xl font-bold">
            Zen<span className="text-orange-500">Gym</span>
          </Link>

          <button
            onClick={() => setMenuOpen(false)}
            className="lg:hidden p-2 hover:bg-white/10 rounded-lg"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-6 border-b border-white/10">
          <p className="text-xs text-slate-500 uppercase tracking-widest">
            Member Portal
          </p>
          <p className="font-semibold mt-1">Welcome to ZenGym</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  active
                    ? "bg-orange-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={19} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={logout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 size={19} className="animate-spin" />
            ) : (
              <LogOut size={19} />
            )}
            <span className="font-medium text-sm">
              {loggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="lg:ml-72 min-h-screen">
        {children}
      </main>
    </div>
  );
}
