
"use client";

import { X } from "lucide-react";

interface ViewModalProps {
  isOpen: boolean;
  title?: string;
  data: { label: string; value: string | number }[];
  onClose: () => void;
}

export default function ViewModal({
  isOpen,
  title = "View Details",
  data,
  onClose,
}: ViewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 transition hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          {data.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 border-b border-white/10 pb-3"
            >
              <span className="text-sm text-gray-400">{item.label}</span>
              <span className="text-right text-sm font-medium text-white">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
