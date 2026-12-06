
"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";

interface ActionButtonsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ActionButtons({
  onView,
  onEdit,
  onDelete,
}: ActionButtonsProps) {
  return (
    <div className="flex items-center gap-3">
      {onView && (
        <button
          type="button"
          title="View"
          onClick={onView}
          className="text-emerald-400 transition hover:text-emerald-300"
        >
          <Eye size={18} />
        </button>
      )}

      {onEdit && (
        <button
          type="button"
          title="Edit"
          onClick={onEdit}
          className="text-blue-400 transition hover:text-blue-300"
        >
          <Pencil size={18} />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          title="Delete"
          onClick={onDelete}
          className="text-red-400 transition hover:text-red-300"
        >
          <Trash2 size={18} />
        </button>
      )}
    </div>
  );
}
