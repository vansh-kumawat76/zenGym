
"use client";

import { FormEvent, ReactNode } from "react";
import { X, Save } from "lucide-react";

type AddEditModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  title: string;
  description?: string;
  children: ReactNode;
  submitting?: boolean;
  submitText?: string;
  submittingText?: string;
  icon?: ReactNode;
  error?: string;
  maxWidth?: string;
};

export default function AddEditModal({
  isOpen,
  onClose,
  onSubmit,
  title,
  description,
  children,
  submitting = false,
  submitText = "Save Changes",
  submittingText = "Saving...",
  icon,
  error,
  maxWidth = "max-w-2xl",
}: AddEditModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl`}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400">
                {icon}
              </div>
            )}

            <div>
              <h2 className="text-xl font-semibold text-white">
                {title}
              </h2>

              {description && (
                <p className="mt-1 text-sm text-slate-400">
                  {description}
                </p>
              )}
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

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-5">
            {children}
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
              <Save size={18} />
              {submitting ? submittingText : submitText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
