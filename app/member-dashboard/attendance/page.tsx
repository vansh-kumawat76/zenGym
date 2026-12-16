
"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

interface AttendanceRecord {
  _id: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: "present" | "absent" | "late";
}

export default function MemberAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await api.get("/api/attendance");
        setRecords(response.data.data || []);
      } catch (error: any) {
        toast.error(
          error.response?.data?.message ||
          "Unable to load attendance history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  const present = records.filter(
    (item) => item.status === "present"
  ).length;

  const absent = records.filter(
    (item) => item.status === "absent"
  ).length;

  const late = records.filter(
    (item) => item.status === "late"
  ).length;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const statusStyle: Record<string, string> = {
    present: "bg-green-500/10 text-green-400",
    absent: "bg-red-500/10 text-red-400",
    late: "bg-yellow-500/10 text-yellow-400",
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <Loader2 className="animate-spin mr-3" size={22} />
        Loading attendance...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-5 py-10 md:px-10 text-white">
      <div className="max-w-6xl mx-auto">
        <section className="mb-10">
          <p className="text-orange-500 font-semibold text-sm tracking-wider">
            MY ACTIVITY
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            Attendance
          </h1>
          <p className="text-slate-400 mt-2">
            Track your gym attendance and visit history.
          </p>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          <StatCard
            label="Total Records"
            value={records.length}
            icon={<CalendarCheck />}
          />
          <StatCard
            label="Present"
            value={present}
            icon={<CheckCircle2 />}
          />
          <StatCard
            label="Absent"
            value={absent}
            icon={<XCircle />}
          />
          <StatCard
            label="Late"
            value={late}
            icon={<Clock />}
          />
        </div>

        <section className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <h2 className="text-xl font-bold">Attendance History</h2>
            <p className="text-sm text-slate-400 mt-1">
              Your date-wise attendance records.
            </p>
          </div>

          {records.length === 0 ? (
            <div className="text-center py-16 px-5">
              <CalendarCheck
                size={42}
                className="mx-auto text-slate-500 mb-4"
              />
              <h3 className="font-semibold text-lg">
                No Attendance Records
              </h3>
              <p className="text-slate-400 text-sm mt-2">
                Your attendance history will appear here once it is marked.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Check In</th>
                    <th className="px-6 py-4">Check Out</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {records.map((record) => (
                    <tr key={record._id} className="hover:bg-white/5">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {formatDate(record.date)}
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {record.checkIn || "—"}
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {record.checkOut || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            statusStyle[record.status] ||
                            "bg-slate-700 text-white"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <span className="text-orange-500">{icon}</span>
      </div>
      <p className="text-3xl font-bold mt-4">{value}</p>
    </div>
  );
}
