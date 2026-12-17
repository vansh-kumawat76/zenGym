
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  UserCircle,
  ChevronDown,
  Users,
  Dumbbell,
  CreditCard,
  CalendarCheck,
  Settings,
  X,
  LogOut,
  UserRound,
  LayoutDashboard,
  CheckCheck,
} from "lucide-react";
import api from "@/lib/axios";

const searchItems = [
  { title: "Dashboard Overview", path: "/dashboard", icon: LayoutDashboard, keywords: "home overview analytics" },
  { title: "Members", path: "/dashboard/members", icon: Users, keywords: "users customers" },
  { title: "Trainers", path: "/dashboard/trainers", icon: Dumbbell, keywords: "coaches staff" },
  { title: "Memberships", path: "/dashboard/memberships", icon: CreditCard, keywords: "plans subscriptions" },
  { title: "Attendance", path: "/dashboard/attendance", icon: CalendarCheck, keywords: "checkin present absent" },
  { title: "Settings", path: "/dashboard/settings", icon: Settings, keywords: "configuration preferences" },
];

export default function Header() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to ZenGym",
      message: "Your dashboard is ready.",
      time: "Just now",
      read: false,
    },
    {
      id: 2,
      title: "Stay updated",
      message: "Check your gym analytics regularly.",
      time: "Today",
      read: false,
    },
  ]);

  const searchRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/api/auth/me");
        if (response.data.success) {
          setUser(response.data.data);
        }
      } catch (error) {
        console.error("Unable to fetch profile:", error);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (!searchRef.current?.contains(target)) setShowSearch(false);
      if (!notificationRef.current?.contains(target)) setShowNotifications(false);
      if (!profileRef.current?.contains(target)) setShowProfile(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredItems = searchItems.filter((item) =>
    `${item.title} ${item.keywords}`.toLowerCase().includes(search.toLowerCase())
  );

  const unreadCount = notifications.filter((item) => !item.read).length;

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, read: true }))
    );
  };

  const logout = async () => {
    try {
      setLoggingOut(true);
      await api.post("/api/auth/logout");
      router.replace("/dashboard-login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  const firstName = user?.name?.trim()?.split(" ")[0] || "Admin";
  const role = user?.role || "Admin";

  return (
    <header className="relative z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
      <div>
        <p className="text-orange-400 text-sm font-medium mb-1">
          ZenGym Dashboard
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-white">
          Welcome back, {firstName}!
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Here's what's happening with your gym today.
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div ref={searchRef} className="relative flex-1 sm:flex-none">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 focus-within:border-orange-500 rounded-xl px-3 py-2.5 transition">
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSearch(true);
              }}
              onFocus={() => setShowSearch(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filteredItems[0]) {
                  router.push(filteredItems[0].path);
                  setSearch("");
                  setShowSearch(false);
                }
                if (e.key === "Escape") setShowSearch(false);
              }}
              placeholder="Search pages..."
              className="bg-transparent outline-none text-white w-full sm:w-36 text-sm placeholder:text-slate-500"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={15} className="text-slate-400" />
              </button>
            )}
          </div>

          {showSearch && search && (
            <div className="absolute top-full right-0 mt-2 w-full sm:w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
              <p className="text-xs text-slate-500 px-4 py-3 border-b border-slate-800">
                SEARCH RESULTS
              </p>
              {filteredItems.length ? (
                filteredItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      onClick={() => {
                        router.push(item.path);
                        setSearch("");
                        setShowSearch(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-orange-400 transition"
                    >
                      <Icon size={18} />
                      {item.title}
                    </button>
                  );
                })
              ) : (
                <p className="p-4 text-sm text-slate-400">
                  No matching pages found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notificationRef} className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="relative p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-orange-400 hover:border-orange-500/50 transition"
            aria-label="Notifications"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-orange-500 text-white text-[10px] flex items-center justify-center border-2 border-slate-950">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-3 w-80 max-w-[90vw] bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-slate-800">
                <h3 className="font-semibold text-white">Notifications</h3>
                <button
                  onClick={markAllRead}
                  className="text-xs text-orange-400 hover:text-orange-300 flex items-center gap-1"
                >
                  <CheckCheck size={14} />
                  Mark all read
                </button>
              </div>

              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 border-b border-slate-800/70 ${!item.read ? "bg-orange-500/5" : ""}`}
                >
                  <div className="flex gap-3">
                    <span className="mt-1.5 w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      <p className="text-xs text-slate-400 mt-1">{item.message}</p>
                      <p className="text-[11px] text-slate-500 mt-2">{item.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 pl-2 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-orange-500/50 transition"
          >
            <UserCircle size={30} className="text-orange-400" />
            <div className="hidden sm:block text-left">
              <p className="text-sm text-white font-medium">{firstName}</p>
              <p className="text-xs text-slate-400 capitalize">{role}</p>
            </div>
            <ChevronDown size={15} className="text-slate-400" />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-full mt-3 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-800">
                <p className="text-sm text-white font-semibold">{user?.name || "Dashboard User"}</p>
                <p className="text-xs text-slate-400 mt-1 break-all">{user?.email || ""}</p>
              </div>

              <button
                onClick={() => {
                  router.push("/dashboard/settings");
                  setShowProfile(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 transition"
              >
                <UserRound size={17} />
                Account Settings
              </button>

              <button
                disabled={loggingOut}
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
              >
                <LogOut size={17} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
