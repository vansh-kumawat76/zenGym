
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  Dumbbell,
  IndianRupee,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from "recharts";

import api from "@/lib/axios";
import Header from "@/components/layout/Header";
import RecentMembers from "@/components/dashboard/RecentMembers";

type DashboardData = {
  totalMembers: number;
  activeMemberships: number;
  totalTrainers: number;
  monthlyRevenueAmount: number;
  membershipStats: {
    active: number;
    expired: number;
    pending: number;
    paused: number;
    cancelled: number;
  };
  monthlyRevenue: {
    month: string;
    revenue: number;
  }[];
};

type AttendanceData = {
  date: string;
  day: string;
  present: number;
  absent: number;
  late: number;
};

const COLORS = [
  "#f97316",
  "#ef4444",
  "#eab308",
  "#3b82f6",
  "#94a3b8",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attendanceData, setAttendanceData] = useState<AttendanceData[]>([]);
const [attendanceLoading, setAttendanceLoading] = useState(true);
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/dashboard/overview");

      if (response.data.success) {
        setData(response.data.data);
      } else {
        setError(
          response.data.message || "Unable to load dashboard."
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  };
const fetchAttendance = async () => {
  try {
    setAttendanceLoading(true);

    const response = await api.get("/api/dashboard/attendance");

    if (response.data.success) {
      setAttendanceData(response.data.data);
    }
  } catch (error) {
    console.error("Attendance analytics error:", error);
    setAttendanceData([]);
  } finally {
    setAttendanceLoading(false);
  }
};
  useEffect(() => {
    fetchDashboard();
    fetchAttendance();
  }, []);

  const stats = [
    {
      title: "Total Members",
      value: data?.totalMembers ?? 0,
      icon: Users,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      title: "Active Memberships",
      value: data?.activeMemberships ?? 0,
      icon: UserCheck,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Total Trainers",
      value: data?.totalTrainers ?? 0,
      icon: Dumbbell,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      title: "Monthly Revenue",
      value: formatCurrency(data?.monthlyRevenueAmount ?? 0),
      icon: IndianRupee,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  const membershipData = data
    ? [
        { name: "Active", value: data.membershipStats.active },
        { name: "Expired", value: data.membershipStats.expired },
        { name: "Pending", value: data.membershipStats.pending },
        { name: "Paused", value: data.membershipStats.paused },
        { name: "Cancelled", value: data.membershipStats.cancelled },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="flex-1 min-w-0 p-4 md:p-8 text-white">
      <Header />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-8 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time insights into your gym performance.
          </p>
        </div>

        <button
          onClick={() => {
  fetchDashboard();
  fetchAttendance();
}}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-sm transition disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-red-400">{error}</p>
          <button
            onClick={fetchDashboard}
            className="text-sm text-orange-400 hover:text-orange-300"
          >
            Try again
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">
                    {stat.title}
                  </p>

                  <h2 className="text-2xl font-bold mt-3">
                    {loading && !data ? "..." : stat.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <Icon size={24} className={stat.color} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
        {/* Revenue Chart */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="mb-6">
            <h2 className="text-lg font-bold">
              Revenue Analytics
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Successful payments over the last 6 months
            </p>
          </div>

          <div className="h-[300px]">
            {loading && !data ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                Loading revenue data...
              </div>
            ) : data?.monthlyRevenue.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.monthlyRevenue}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                    width={85}
                  />
                  <Tooltip
                    cursor={{ fill: "#334155", opacity: 0.2 }}
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Revenue",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#f97316"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No revenue data available.
              </div>
            )}
          </div>
        </div>

        {/* Membership Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="mb-6">
            <h2 className="text-lg font-bold">
              Membership Overview
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Current membership distribution
            </p>
          </div>

          <div className="h-[300px]">
            {loading && !data ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                Loading membership data...
              </div>
            ) : membershipData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={membershipData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {membershipData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />

                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-slate-300 text-xs">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No membership data available.
              </div>
            )}
          </div>
        </div>
      </div>

{/* Attendance Analytics */}
<div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-5">
  <div className="mb-6">
    <h2 className="text-lg font-bold">Attendance Analytics</h2>
    <p className="text-sm text-slate-400 mt-1">
      Daily attendance overview for the last 7 days
    </p>
  </div>

  <div className="h-[320px]">
    {attendanceLoading ? (
      <div className="h-full flex items-center justify-center text-slate-400">
        Loading attendance data...
      </div>
    ) : attendanceData.length > 0 ? (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={attendanceData}
          margin={{ top: 10, right: 15, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
            vertical={false}
          />

          <XAxis
            dataKey="day"
            stroke="#94a3b8"
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            stroke="#94a3b8"
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              border: "1px solid #334155",
              borderRadius: "10px",
              color: "#fff",
            }}
          />

          <Legend />

          <Line
            type="monotone"
            dataKey="present"
            name="Present"
            stroke="#22c55e"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />

          <Line
            type="monotone"
            dataKey="absent"
            name="Absent"
            stroke="#ef4444"
            strokeWidth={3}
            dot={{ r: 4 }}
          />

          <Line
            type="monotone"
            dataKey="late"
            name="Late"
            stroke="#eab308"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    ) : (
      <div className="h-full flex items-center justify-center text-slate-400">
        No attendance data available.
      </div>
    )}
  </div>
</div>

      {/* Recent Members */}
      <RecentMembers />

      <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
        <TrendingUp size={14} />
        Analytics are calculated from your gym database.
      </div>
    </div>
  );
}
