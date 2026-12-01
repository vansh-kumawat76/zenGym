
"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";

type DeleteUserModalProps = {
  userId: string;
  userName: string;
  onClose: () => void;
  onSuccess: () => void;
};

export default function DeleteUserModal({
  userId,
  userName,
  onClose,
  onSuccess,
}: DeleteUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.delete(`/api/users/${userId}`);

      if (response.data.success) {
        onSuccess();
        onClose();
      } else {
        setError(response.data.message || "Unable to delete user.");
      }
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to delete user. Please try again."
        );
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <h2 className="text-lg font-semibold text-white">
            Delete User
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
            <Trash2 size={26} className="text-red-400" />
          </div>

          <h3 className="text-lg font-semibold text-white">
            Are you sure?
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            You are about to delete{" "}
            <span className="font-semibold text-white">{userName}</span>.
            This action cannot be undone.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={16} />
              {loading ? "Deleting..." : "Delete User"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
