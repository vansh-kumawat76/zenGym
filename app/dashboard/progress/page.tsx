
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  TrendingUp,
  Weight,
  Activity,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import ActionButtons from "@/components/common/ActionButtons";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ViewModal from "@/components/common/ViewModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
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

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
}

export default function ProgressPage() {
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    limit: 10,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] =
    useState<ProgressRecord | null>(null);

  const [viewingRecord, setViewingRecord] =
    useState<ProgressRecord | null>(null);

  const [recordToDelete, setRecordToDelete] =
    useState<ProgressRecord | null>(null);

  const [deleting, setDeleting] = useState(false);

  const fetchProgress = useCallback(async (page = currentPage) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/progress", {
        params: {
          page,
          limit: 10,
        },
      });

      if (response.data.success) {
        setRecords(response.data.data || []);

        if (response.data.pagination) {
          setPagination(response.data.pagination);
        }
      } else {
        setError(
          response.data.message || "Unable to load progress records."
        );
      }
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to load progress records."
        );
      } else {
        setError("Something went wrong while loading progress records.");
      }
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchProgress(currentPage);
  }, [fetchProgress, currentPage]);

  const averageWeight =
    records.length > 0
      ? (
          records.reduce((total, item) => total + item.weight, 0) /
          records.length
        ).toFixed(1)
      : "0";

  const bodyFatRecords = records.filter(
    (item) => item.bodyFat !== undefined
  );

  const averageBodyFat =
    bodyFatRecords.length > 0
      ? (
          bodyFatRecords.reduce(
            (total, item) => total + (item.bodyFat ?? 0),
            0
          ) / bodyFatRecords.length
        ).toFixed(1)
      : "0";

  const handleCreate = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: ProgressRecord) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
  };

  const handleSuccess = async () => {
    handleCloseModal();
    await fetchProgress(currentPage);
  };

  const handleDelete = async () => {
    if (!recordToDelete) return;

    try {
      setDeleting(true);

      const response = await api.delete(
        `/api/progress/${recordToDelete._id}`
      );

      if (response.data.success) {
        toast.success(
          response.data.message || "Progress record deleted successfully."
        );

        setRecordToDelete(null);

        if (records.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        } else {
          await fetchProgress(currentPage);
        }
      } else {
        toast.error(
          response.data.message || "Unable to delete progress record."
        );
      }
    } catch (err) {
      if (isAxiosError(err)) {
        toast.error(
          err.response?.data?.message ||
            "Unable to delete progress record."
        );
      } else {
        toast.error(
          "Something went wrong while deleting the progress record."
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  const formatValue = (value?: number, unit = "") =>
    value !== undefined && value !== null
      ? `${value}${unit}`
      : "—";

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => fetchProgress(currentPage)}
      />
    );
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
          onClick={handleCreate}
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
            {pagination.totalRecords}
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
          <p className="mt-1 text-xs text-gray-500">Current page average</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Average Body Fat</p>
            <TrendingUp className="text-purple-400" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {averageBodyFat}%
          </p>
          <p className="mt-1 text-xs text-gray-500">Current page average</p>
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
                      {record.memberId?.userId?.name || "Unknown Member"}
                    </td>

                    <td className="px-5 py-4">
                      {record.weight} kg
                    </td>

                    <td className="px-5 py-4">
                      {formatValue(record.height, " cm")}
                    </td>

                    <td className="px-5 py-4">
                      {formatValue(record.bodyFat, "%")}
                    </td>

                    <td className="px-5 py-4 text-gray-400">
                      {new Date(record.recordedAt).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <ActionButtons
                        onView={() => setViewingRecord(record)}
                        onEdit={() => handleEdit(record)}
                        onDelete={() => setRecordToDelete(record)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalRecords > 0 && (
          <div className="flex flex-col justify-between gap-4 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-400">
              Showing{" "}
              {(currentPage - 1) * pagination.limit + 1} to{" "}
              {Math.min(
                currentPage * pagination.limit,
                pagination.totalRecords
              )}{" "}
              of {pagination.totalRecords} records
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-sm transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="text-sm text-gray-300">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= pagination.totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-sm transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Progress Modal */}
      <ProgressModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
        editData={editingRecord}
      />

      {/* View Progress Modal */}
      <ViewModal
        isOpen={!!viewingRecord}
        title="Progress Details"
        onClose={() => setViewingRecord(null)}
        data={
          viewingRecord
            ? [
                {
                  label: "Member",
                  value:
                    viewingRecord.memberId?.userId?.name ||
                    "Unknown Member",
                },
                {
                  label: "Email",
                  value: viewingRecord.memberId?.userId?.email || "—",
                },
                {
                  label: "Weight",
                  value: formatValue(viewingRecord.weight, " kg"),
                },
                {
                  label: "Height",
                  value: formatValue(viewingRecord.height, " cm"),
                },
                {
                  label: "Body Fat",
                  value: formatValue(viewingRecord.bodyFat, "%"),
                },
                {
                  label: "Chest",
                  value: formatValue(viewingRecord.chest, " cm"),
                },
                {
                  label: "Waist",
                  value: formatValue(viewingRecord.waist, " cm"),
                },
                {
                  label: "Hips",
                  value: formatValue(viewingRecord.hips, " cm"),
                },
                {
                  label: "Arms",
                  value: formatValue(viewingRecord.arms, " cm"),
                },
                {
                  label: "Thighs",
                  value: formatValue(viewingRecord.thighs, " cm"),
                },
                {
                  label: "Recorded Date",
                  value: viewingRecord.recordedAt
                    ? new Date(viewingRecord.recordedAt).toLocaleDateString("en-IN")
                    : "—",
                },
                {
                  label: "Notes",
                  value: viewingRecord.notes || "—",
                },
              ]
            : []
        }
      />

      {/* Delete Confirmation */}
      <DeleteConfirmation
        isOpen={!!recordToDelete}
        title="Delete Progress Record"
        message="Are you sure you want to delete this progress record? This action cannot be undone."
        itemName={
          recordToDelete
            ? `${recordToDelete.memberId?.userId?.name || "Member"} — ${recordToDelete.weight} kg`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setRecordToDelete(null)}
      />
    </div>
  );
}
