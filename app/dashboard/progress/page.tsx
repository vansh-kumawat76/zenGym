
"use client";

import { useEffect, useState } from "react";
import { Plus, TrendingUp, Weight, Activity } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import ActionButtons from "@/components/common/ActionButtons";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ProgressModal from "./ProgressModal";

interface ProgressRecord {
  _id: string;
  memberId?: {
    _id: string;
    userId?: {
      name?: string;
      email?: string;
    };
  };
  weight: number;
  height?: number;
  bodyFat?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  arms?: number;
  thighs?: number;
  notes?: string;
  recordedAt: string;
}

export default function ProgressPage() {
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/progress");

      if (response.data.success) {
        setRecords(response.data.data || []);
      } else {
        setError(
          response.data.message || "Unable to load progress records."
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load progress records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const averageWeight =
    records.length > 0
      ? (
          records.reduce((total, item) => total + item.weight, 0) /
          records.length
        ).toFixed(1)
      : "0";

  const averageBodyFat = (() => {
    const values = records
      .map((item) => item.bodyFat)
      .filter((value): value is number => value !== undefined);

    return values.length
      ? (
          values.reduce((total, value) => total + value, 0) /
          values.length
        ).toFixed(1)
      : "0";
  })();

  const handleView = (record: ProgressRecord) => {
    toast.info(
      `${record.memberId?.userId?.name || "Member"} — ${record.weight} kg`
    );
  };

  const handleEdit = () => {
    toast.info("Edit functionality will be added in the next step.");
  };

  const handleDelete = () => {
    toast.info("Delete functionality will be added in the next step.");
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchProgress} />;
  }

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Progress Tracking</h1>
          <p className="mt-1 text-sm text-gray-400">
            Monitor and manage member fitness progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-600"
        >
          <Plus size={18} />
          Add Progress
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Records</p>
            <Activity className="text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {records.length}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Average Weight</p>
            <Weight className="text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {averageWeight} kg
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Average Body Fat</p>
            <TrendingUp className="text-purple-400" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {averageBodyFat}%
          </p>
        </div>
      </div>

      {/* Progress Records */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111827]">
        <div className="border-b border-white/10 p-5">
          <h2 className="font-semibold">Progress Records</h2>
          <p className="mt-1 text-sm text-gray-400">
            Latest member progress entries.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-gray-400">
              <tr>
                <th className="px-5 py-4">Member</th>
                <th className="px-5 py-4">Weight</th>
                <th className="px-5 py-4">Height</th>
                <th className="px-5 py-4">Body Fat</th>
                <th className="px-5 py-4">Recorded At</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {records.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-gray-400"
                  >
                    No progress records found.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr
                    key={record._id}
                    className="transition hover:bg-white/5"
                  >
                    <td className="px-5 py-4 font-medium">
                      {record.memberId?.userId?.name ||
                        "Unknown Member"}
                    </td>

                    <td className="px-5 py-4">
                      {record.weight} kg
                    </td>

                    <td className="px-5 py-4">
                      {record.height
                        ? `${record.height} cm`
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      {record.bodyFat !== undefined
                        ? `${record.bodyFat}%`
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-400">
                      {new Date(
                        record.recordedAt
                      ).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <ActionButtons
                        onView={() => handleView(record)}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Progress Modal */}
      <ProgressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchProgress}
      />
    </div>
  );
}
