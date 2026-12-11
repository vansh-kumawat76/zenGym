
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4">
      <div className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl">

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 p-6">
          <h2 className="text-xl font-semibold text-white">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {data.map((item) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-4 border-b border-white/10 pb-3"
              >
                <span className="shrink-0 text-sm text-gray-400">
                  {item.label}
                </span>

                <span className="min-w-0 break-words text-right text-sm font-medium text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-white/10 p-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
