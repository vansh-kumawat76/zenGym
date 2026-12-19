
"use client";

import { useCallback, useEffect, useState } from "react";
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
  ArrowUpRight,
  Activity,
  CheckCircle2,
  Clock3,
  XCircle,
  Wallet,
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
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/api/reports");

      if (response.data.success) {
        setReports(response.data.data);
      } else {
        setError(response.data.message || "Unable to load reports.");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load reports."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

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

  const totalAttendance = reports
    ? reports.attendance.reduce((sum, item) => sum + item.count, 0)
    : 0;

  const stats = reports
    ? [
        {
          title: "Total Revenue",
          value: formatCurrency(reports.revenue.total),
          icon: IndianRupee,
          color: "text-emerald-400",
          bg: "bg-emerald-500/10",
          border: "hover:border-emerald-500/30",
          description: "Successful payment revenue",
        },
        {
          title: "Total Members",
          value: reports.memberships.total.toLocaleString("en-IN"),
          icon: Users,
          color: "text-blue-400",
          bg: "bg-blue-500/10",
          border: "hover:border-blue-500/30",
          description: "Total member profiles",
        },
        {
          title: "Total Trainers",
          value: reports.trainers.total.toLocaleString("en-IN"),
          icon: Dumbbell,
          color: "text-purple-400",
          bg: "bg-purple-500/10",
          border: "hover:border-purple-500/30",
          description: "Registered trainers",
        },
        {
          title: "Present Attendance",
          value: getCount(reports.attendance, "present").toLocaleString("en-IN"),
          icon: CalendarCheck,
          color: "text-orange-400",
          bg: "bg-orange-500/10",
          border: "hover:border-orange-500/30",
          description: "Recorded present entries",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-emerald-400" size={34} />
          <p className="text-sm text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[#111827] p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
            <Activity className="text-red-400" size={26} />
          </div>
          <h2 className="text-lg font-semibold text-white">
            Unable to load reports
          </h2>
          <p className="mt-2 text-sm text-gray-400">{error}</p>
          <button
            onClick={() => fetchReports()}
            className="mt-6 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!reports) return null;

  return (
    <div className="space-y-7 pb-8 text-white">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <p className="text-xs font-semibold tracking-[0.2em] text-emerald-400">
              BUSINESS OVERVIEW
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Monitor your gym performance and business growth.
          </p>
        </div>

        <button
          onClick={() => fetchReports(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-3 text-sm font-semibold text-gray-300 transition hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:text-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh Reports"}
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`group rounded-2xl border border-white/10 bg-[#111827] p-5 transition duration-300 ${item.border}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">
                    {item.title}
                  </p>
                  <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={22} className={item.color} />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-white/5 pt-4">
                <ArrowUpRight size={15} className={item.color} />
                <p className="text-xs text-gray-500">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue & Membership */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Revenue */}
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-500/10 p-3">
                <Wallet className="text-emerald-400" size={21} />
              </div>
              <div>
                <h2 className="font-semibold">Revenue & Payments</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Payment status overview
                </p>
              </div>
            </div>
            <CreditCard className="text-gray-600" size={20} />
          </div>

          <div className="mt-7 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.04] p-5">
            <p className="text-sm text-gray-400">Total Revenue</p>
            <h3 className="mt-2 text-3xl font-bold text-emerald-400">
              {formatCurrency(reports.revenue.total)}
            </h3>
            <p className="mt-2 text-xs text-gray-500">
              Revenue from successful payments
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {[
              {
                label: "Successful",
                status: "success",
                icon: CheckCircle2,
                color: "text-emerald-400",
                bg: "bg-emerald-400",
              },
              {
                label: "Pending",
                status: "pending",
                icon: Clock3,
                color: "text-orange-400",
                bg: "bg-orange-400",
              },
              {
                label: "Failed",
                status: "failed",
                icon: XCircle,
                color: "text-red-400",
                bg: "bg-red-400",
              },
            ].map((item) => {
              const Icon = item.icon;
              const count = getCount(reports.revenue.payments, item.status);
              const total = reports.revenue.payments.reduce(
                (sum, payment) => sum + payment.count,
                0
              );

              return (
                <div key={item.status}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon size={16} className={item.color} />
                      <span className="text-sm text-gray-400">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-sm font-semibold">{count}</span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div
                      className={`h-full rounded-full ${item.bg} transition-all duration-500`}
                      style={{
                        width: `${(count / Math.max(total, 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Membership */}
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3">
                <Users className="text-blue-400" size={21} />
              </div>
              <div>
                <h2 className="font-semibold">Membership Overview</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Member subscription status
                </p>
              </div>
            </div>
            <Activity className="text-gray-600" size={20} />
          </div>

          <div className="mt-7 flex items-center justify-between rounded-xl border border-blue-500/10 bg-blue-500/[0.04] p-5">
            <div>
              <p className="text-sm text-gray-400">Total Members</p>
              <h3 className="mt-2 text-3xl font-bold">
                {reports.memberships.total}
              </h3>
            </div>
            <div className="rounded-xl bg-blue-500/10 p-3">
              <Users className="text-blue-400" size={25} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              { label: "Active", status: "active", color: "text-emerald-400", bg: "bg-emerald-500/10" },
              { label: "Pending", status: "pending", color: "text-orange-400", bg: "bg-orange-500/10" },
              { label: "Expired", status: "expired", color: "text-red-400", bg: "bg-red-500/10" },
              { label: "Paused", status: "paused", color: "text-blue-400", bg: "bg-blue-500/10" },
              { label: "Cancelled", status: "cancelled", color: "text-gray-400", bg: "bg-white/5" },
            ].map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3"
              >
                <span className="text-sm text-gray-400">{item.label}</span>
                <span className={`rounded-lg px-2.5 py-1 text-sm font-bold ${item.color} ${item.bg}`}>
                  {getCount(reports.memberships.statuses, item.status)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Attendance & Growth */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Attendance */}
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-500/10 p-3">
              <CalendarCheck className="text-orange-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Attendance Overview</h2>
              <p className="mt-1 text-xs text-gray-500">
                Attendance status summary
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-white/5 bg-white/[0.02] p-5">
            <p className="text-sm text-gray-400">Total Attendance Entries</p>
            <h3 className="mt-2 text-3xl font-bold">{totalAttendance}</h3>
          </div>

          <div className="mt-6 space-y-6">
            {[
              { label: "Present", status: "present", color: "bg-emerald-400", text: "text-emerald-400" },
              { label: "Absent", status: "absent", color: "bg-red-400", text: "text-red-400" },
              { label: "Late", status: "late", color: "bg-orange-400", text: "text-orange-400" },
            ].map((item) => {
              const count = getCount(reports.attendance, item.status);
              const percentage =
                (count / Math.max(totalAttendance, 1)) * 100;

              return (
                <div key={item.status}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {item.label}
                    </span>
                    <span className={`text-sm font-bold ${item.text}`}>
                      {count}{" "}
                      <span className="text-xs font-normal text-gray-500">
                        ({percentage.toFixed(1)}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Member Growth */}
        <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/10 p-3">
              <TrendingUp className="text-purple-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Member Growth</h2>
              <p className="mt-1 text-xs text-gray-500">
                Monthly new registrations
              </p>
            </div>
          </div>

          {reports.memberGrowth.length === 0 ? (
            <div className="flex min-h-[230px] flex-col items-center justify-center text-center">
              <TrendingUp size={30} className="text-gray-600" />
              <p className="mt-3 text-sm text-gray-400">
                No member growth data available.
              </p>
            </div>
          ) : (
            <div className="mt-7 space-y-5">
              {reports.memberGrowth.map((item) => (
                <div key={`${item._id.year}-${item._id.month}`}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {new Date(
                        item._id.year,
                        item._id.month - 1
                      ).toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="text-sm font-semibold">
                      {item.count} members
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-purple-400 transition-all duration-500"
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
      </div>

      {/* Trainer Performance */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/10 p-3">
              <Dumbbell className="text-purple-400" size={21} />
            </div>
            <div>
              <h2 className="font-semibold">Trainer Performance</h2>
              <p className="mt-1 text-xs text-gray-500">
                Trainer-wise assigned member overview
              </p>
            </div>
          </div>

          <span className="w-fit rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-400">
            {reports.trainers.performance.length} Trainers
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/[0.02] text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Trainer</th>
                <th className="px-6 py-4 font-medium">Assigned Members</th>
                <th className="px-6 py-4 font-medium">Performance</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {reports.trainers.performance.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-gray-500">
                    No trainer assignment data available.
                  </td>
                </tr>
              ) : (
                reports.trainers.performance.map((trainer) => {
                  const maxAssigned = Math.max(
                    ...reports.trainers.performance.map(
                      (item) => item.assignedMembers
                    ),
                    1
                  );

                  return (
                    <tr
                      key={trainer.trainerId}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
                            <Dumbbell size={18} className="text-purple-400" />
                          </div>
                          <span className="font-medium text-gray-200">
                            {trainer.trainerName}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 font-semibold text-emerald-400">
                        {trainer.assignedMembers}
                      </td>

                      <td className="min-w-[180px] px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                            <div
                              className="h-full rounded-full bg-purple-400"
                              style={{
                                width: `${
                                  (trainer.assignedMembers / maxAssigned) * 100
                                }%`,
                              }}
                            />
                          </div>
                          <span className="w-8 text-right text-xs text-gray-500">
                            {Math.round(
                              (trainer.assignedMembers / maxAssigned) * 100
                            )}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-center text-xs text-gray-600">
        Analytics data is based on the information currently available in ZenGym.
      </p>
    </div>
  );
}
