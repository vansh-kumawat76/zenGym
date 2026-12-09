
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import {
  IndianRupee,
  Users,
  CalendarCheck,
  TrendingUp,
  Dumbbell,
  CreditCard,
  RefreshCw,
  Loader2,
} from "lucide-react";

interface ReportData {
  revenue: {
    total: number;
    payments: { _id: string; count: number }[];
  };
  memberships: {
    total: number;
    statuses: { _id: string; count: number }[];
  };
  attendance: { _id: string; count: number }[];
  memberGrowth: {
    _id: { year: number; month: number };
    count: number;
  }[];
  trainers: {
    total: number;
    performance: {
      trainerId: string;
      trainerName: string;
      assignedMembers: number;
    }[];
  };
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/reports");
      setReports(response.data.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const getCount = (
    items: { _id: string; count: number }[],
    status: string
  ) => items.find((item) => item._id === status)?.count || 0;

  const maxGrowth = Math.max(
    ...(reports?.memberGrowth.map((item) => item.count) || [0]),
    1
  );

  const stats = reports
    ? [
        {
          title: "Total Revenue",
          value: formatCurrency(reports.revenue.total),
          icon: IndianRupee,
          color: "text-emerald-400",
          bg: "bg-emerald-500/10",
        },
        {
          title: "Total Members",
          value: reports.memberships.total,
          icon: Users,
          color: "text-blue-400",
          bg: "bg-blue-500/10",
        },
        {
          title: "Total Trainers",
          value: reports.trainers.total,
          icon: Dumbbell,
          color: "text-purple-400",
          bg: "bg-purple-500/10",
        },
        {
          title: "Present Attendance",
          value: getCount(reports.attendance, "present"),
          icon: CalendarCheck,
          color: "text-orange-400",
          bg: "bg-orange-500/10",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-emerald-400">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <p className="mb-4 text-red-400">{error}</p>
        <button
          onClick={fetchReports}
          className="rounded-lg bg-emerald-500 px-5 py-2 font-semibold text-black"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!reports) return null;

  return (
    <div className="space-y-7 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            BUSINESS OVERVIEW
          </p>
          <h1 className="mt-1 text-3xl font-bold">
            Reports & Analytics
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Track your gym performance and business growth.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm transition hover:border-emerald-500/40 hover:bg-emerald-500/10"
        >
          <RefreshCw size={16} />
          Refresh Reports
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">{item.title}</p>
                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon className={item.color} size={21} />
                </div>
              </div>
              <h2 className="mt-5 text-2xl font-bold">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <CreditCard className="text-emerald-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Revenue & Payments</h2>
              <p className="text-xs text-gray-400">Payment status overview</p>
            </div>
          </div>

          <p className="text-3xl font-bold text-emerald-400">
            {formatCurrency(reports.revenue.total)}
          </p>
          <p className="mt-1 text-sm text-gray-400">Successful payment revenue</p>

          <div className="mt-6 space-y-4">
            {["success", "pending", "failed"].map((status) => (
              <div key={status} className="flex justify-between">
                <span className="text-sm capitalize text-gray-400">
                  {status} payments
                </span>
                <span className="font-semibold">
                  {getCount(reports.revenue.payments, status)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3">
              <Users className="text-blue-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Membership Overview</h2>
              <p className="text-xs text-gray-400">Member subscription status</p>
            </div>
          </div>

          <p className="text-3xl font-bold">{reports.memberships.total}</p>
          <p className="mt-1 text-sm text-gray-400">Total member profiles</p>

          <div className="mt-6 space-y-4">
            {["active", "pending", "expired", "paused", "cancelled"].map(
              (status) => (
                <div key={status} className="flex justify-between">
                  <span className="text-sm capitalize text-gray-400">
                    {status}
                  </span>
                  <span className="font-semibold">
                    {getCount(reports.memberships.statuses, status)}
                  </span>
                </div>
              )
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-orange-500/10 p-3">
              <CalendarCheck className="text-orange-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Attendance Overview</h2>
              <p className="text-xs text-gray-400">Attendance status summary</p>
            </div>
          </div>

          <div className="space-y-5">
            {["present", "absent", "late"].map((status) => (
              <div key={status}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="capitalize text-gray-400">{status}</span>
                  <span className="font-semibold">
                    {getCount(reports.attendance, status)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{
                      width: `${
                        (getCount(reports.attendance, status) /
                          Math.max(
                            reports.attendance.reduce(
                              (sum, item) => sum + item.count,
                              0
                            ),
                            1
                          )) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/10 p-3">
              <TrendingUp className="text-purple-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Member Growth</h2>
              <p className="text-xs text-gray-400">Monthly new registrations</p>
            </div>
          </div>

          {reports.memberGrowth.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              No member growth data available.
            </p>
          ) : (
            <div className="space-y-4">
              {reports.memberGrowth.map((item) => (
                <div
                  key={`${item._id.year}-${item._id.month}`}
                >
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-gray-400">
                      {new Date(
                        item._id.year,
                        item._id.month - 1
                      ).toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-purple-400"
                      style={{
                        width: `${(item.count / maxGrowth) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-6 xl:col-span-2">
          <div className="mb-6">
            <h2 className="font-semibold">Trainer Performance</h2>
            <p className="mt-1 text-xs text-gray-400">
              Trainer-wise assigned member overview
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="pb-4 font-medium">Trainer</th>
                  <th className="pb-4 font-medium">Assigned Members</th>
                </tr>
              </thead>
              <tbody>
                {reports.trainers.performance.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="py-8 text-center text-gray-500">
                      No trainer assignment data available.
                    </td>
                  </tr>
                ) : (
                  reports.trainers.performance.map((trainer) => (
                    <tr
                      key={trainer.trainerId}
                      className="border-b border-white/5 last:border-0"
                    >
                      <td className="py-4 font-medium">
                        {trainer.trainerName}
                      </td>
                      <td className="py-4 text-emerald-400">
                        {trainer.assignedMembers}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

