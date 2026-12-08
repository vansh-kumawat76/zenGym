
"use client";

import { useEffect, useState } from "react";
import { X, CalendarCheck } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";

type AddAttendanceModalProps = {
  onClose: () => void;
  onSuccess: () => void;
};

type Member = {
  _id: string;
  userId: {
    name: string;
    email: string;
  } | null;
};

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getCurrentTime = () => {
  const now = new Date();

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
};

export default function AddAttendanceModal({
  onClose,
  onSuccess,
}: AddAttendanceModalProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    memberId: "",
    date: getTodayDate(),
    checkIn: getCurrentTime(),
    checkOut: "",
    status: "present",
  });

  useEffect(() => {
    let isMounted = true;

    const fetchMembers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/members");

        if (!isMounted) return;

        setMembers(response.data.data || []);
      } catch (error) {
        if (!isMounted) return;

        if (isAxiosError(error)) {
          setError(
            error.response?.data?.message ||
              "Unable to load members."
          );
        } else {
          setError("Unable to load members.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMembers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        memberId: formData.memberId,
        date: formData.date,
        checkIn: formData.checkIn
          ? new Date(`${formData.date}T${formData.checkIn}:00`).toISOString()
          : null,
        checkOut: formData.checkOut
          ? new Date(`${formData.date}T${formData.checkOut}:00`).toISOString()
          : null,
        status: formData.status,
      };

      const response = await api.post("/api/attendance", payload);

      if (response.data.success) {
        onSuccess();
        onClose();
      } else {
        setError(
          response.data.message || "Unable to mark attendance."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to mark attendance. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-3">
              <CalendarCheck className="text-emerald-400" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Mark Attendance
              </h2>

              <p className="text-sm text-slate-400">
                Record member attendance details.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="py-12 text-center text-slate-400">
            Loading members...
          </div>
        ) : error && members.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-red-400">{error}</p>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-lg bg-slate-700 px-4 py-2 text-white"
            >
              Close
            </button>
          </div>
        ) : members.length === 0 ? (
          <p className="py-8 text-center text-slate-400">
            No members found. Please create a member first.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Member Details */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">
                Member Details
              </h3>

              <div>
                <label className={labelClass}>
                  Select Member *
                </label>

                <select
                  name="memberId"
                  value={formData.memberId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Choose a member</option>

                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.userId?.name || "Unknown Member"} (
                      {member.userId?.email || "No email"})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attendance Details */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">
                Attendance Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Attendance Date *
                  </label>

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Check In
                  </label>

                  <input
                    type="time"
                    name="checkIn"
                    value={formData.checkIn}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Check Out
                  </label>

                  <input
                    type="time"
                    name="checkOut"
                    value={formData.checkOut}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Attendance Status *
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CalendarCheck size={18} />

                {submitting ? "Saving..." : "Mark Attendance"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
