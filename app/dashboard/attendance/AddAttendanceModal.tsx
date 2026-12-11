
"use client";

import { useEffect, useState } from "react";
import { X, CalendarCheck } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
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

type FormErrors = {
  memberId?: string;
  date?: string;
  checkIn?: string;
  checkOut?: string;
  status?: string;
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

  const [errors, setErrors] = useState<FormErrors>({});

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

  const validateField = (
    field: keyof FormErrors,
    value: string,
    data = formData
  ): string => {
    switch (field) {
      case "memberId":
        if (!value) return "Please select a member.";
        break;

      case "date":
        if (!value) return "Attendance date is required.";

        if (
          Number.isNaN(new Date(`${value}T00:00:00`).getTime())
        ) {
          return "Please enter a valid date.";
        }

        if (value > getTodayDate()) {
          return "Future attendance dates are not allowed.";
        }
        break;

      case "checkIn":
        if (value && data.checkOut && value >= data.checkOut) {
          return "Check-in time must be before check-out time.";
        }
        break;

      case "checkOut":
        if (value && !data.checkIn) {
          return "Check-in time is required when check-out is provided.";
        }

        if (value && data.checkIn && value <= data.checkIn) {
          return "Check-out time must be after check-in time.";
        }
        break;

      case "status":
        if (!["present", "absent", "late"].includes(value)) {
          return "Please select a valid attendance status.";
        }
        break;
    }

    return "";
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    (
      ["memberId", "date", "checkIn", "checkOut", "status"] as const
    ).forEach((field) => {
      const message = validateField(field, formData[field]);

      if (message) {
        newErrors[field] = message;
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const field = name as keyof FormErrors;

    const updatedData = {
      ...formData,
      [name]: value,
    };

    setFormData(updatedData);

    setErrors((prev) => {
      const updatedErrors = { ...prev };

      if (field in prev) {
        updatedErrors[field] = validateField(
          field,
          value,
          updatedData
        );
      }

      if (name === "checkIn" && prev.checkOut) {
        updatedErrors.checkOut = validateField(
          "checkOut",
          updatedData.checkOut,
          updatedData
        );
      }

      if (name === "checkOut" && prev.checkIn) {
        updatedErrors.checkIn = validateField(
          "checkIn",
          updatedData.checkIn,
          updatedData
        );
      }

      return updatedErrors;
    });

    setError("");
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const field = e.target.name as keyof FormErrors;

    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, formData[field]),
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        memberId: formData.memberId,
        date: formData.date,
        checkIn: formData.checkIn
          ? new Date(
              `${formData.date}T${formData.checkIn}:00`
            ).toISOString()
          : null,
        checkOut: formData.checkOut
          ? new Date(
              `${formData.date}T${formData.checkOut}:00`
            ).toISOString()
          : null,
        status: formData.status,
      };

      const response = await api.post("/api/attendance", payload);

      if (response.data.success) {
        toast.success("Attendance marked successfully.");
        onSuccess();
        onClose();
      } else {
        const message =
          response.data.message || "Unable to mark attendance.";

        setError(message);
        toast.error(message);
      }
    } catch (error) {
      let message = "Something went wrong. Please try again.";

      if (isAxiosError(error)) {
        message =
          error.response?.data?.message ||
          "Unable to mark attendance. Please try again.";
      }

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: keyof FormErrors) =>
    `w-full rounded-lg border ${
      errors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-slate-700 focus:border-emerald-500"
    } bg-slate-800 px-4 py-3 text-white outline-none transition disabled:cursor-not-allowed disabled:opacity-60`;

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  const renderError = (field: keyof FormErrors) =>
    errors[field] ? (
      <p className="mt-1.5 text-xs text-red-400">
        {errors[field]}
      </p>
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-3">
              <CalendarCheck
                className="text-emerald-400"
                size={24}
              />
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
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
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
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6"
          >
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
                  onBlur={handleBlur}
                  disabled={submitting}
                  className={inputClass("memberId")}
                >
                  <option value="">Choose a member</option>

                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.userId?.name || "Unknown Member"} (
                      {member.userId?.email || "No email"})
                    </option>
                  ))}
                </select>

                {renderError("memberId")}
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
                    onBlur={handleBlur}
                    disabled={submitting}
                    className={inputClass("date")}
                  />

                  {renderError("date")}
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
                    onBlur={handleBlur}
                    disabled={submitting}
                    className={inputClass("checkIn")}
                  />

                  {renderError("checkIn")}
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
                    onBlur={handleBlur}
                    disabled={submitting}
                    className={inputClass("checkOut")}
                  />

                  {renderError("checkOut")}
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Attendance Status *
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={submitting}
                    className={inputClass("status")}
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                  </select>

                  {renderError("status")}
                </div>
              </div>
            </div>

            {/* API Error */}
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
                disabled={submitting}
                className="rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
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
