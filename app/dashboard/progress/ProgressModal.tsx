
"use client";

import { useEffect, useState } from "react";
import { X, Plus, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

interface Member {
  _id: string;
  userId?: {
    name?: string;
    email?: string;
  };
}

interface ProgressRecord {
  _id: string;
  memberId?: {
    _id: string;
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

interface ProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editData?: ProgressRecord | null;
}

export default function ProgressModal({
  isOpen,
  onClose,
  onSuccess,
  editData,
}: ProgressModalProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    memberId: "",
    weight: "",
    height: "",
    bodyFat: "",
    chest: "",
    waist: "",
    hips: "",
    arms: "",
    thighs: "",
    notes: "",
    recordedAt: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (!isOpen) return;

    const fetchMembers = async () => {
      try {
        setLoadingMembers(true);
        const response = await api.get("/api/members");
        setMembers(response.data.data || []);
      } catch (error: any) {
        toast.error(
          error.response?.data?.message || "Unable to load members."
        );
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    if (editData) {
      setForm({
        memberId: editData.memberId?._id || "",
        weight: String(editData.weight ?? ""),
        height: String(editData.height ?? ""),
        bodyFat: String(editData.bodyFat ?? ""),
        chest: String(editData.chest ?? ""),
        waist: String(editData.waist ?? ""),
        hips: String(editData.hips ?? ""),
        arms: String(editData.arms ?? ""),
        thighs: String(editData.thighs ?? ""),
        notes: editData.notes || "",
        recordedAt: editData.recordedAt
          ? new Date(editData.recordedAt).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      });
    } else {
      setForm({
        memberId: "",
        weight: "",
        height: "",
        bodyFat: "",
        chest: "",
        waist: "",
        hips: "",
        arms: "",
        thighs: "",
        notes: "",
        recordedAt: new Date().toISOString().slice(0, 10),
      });
    }
  }, [isOpen, editData]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.memberId) {
      toast.error("Please select a member.");
      return;
    }

    if (!form.weight || Number(form.weight) <= 0) {
      toast.error("Please enter a valid weight.");
      return;
    }

    const numericFields = [
      "weight",
      "height",
      "bodyFat",
      "chest",
      "waist",
      "hips",
      "arms",
      "thighs",
    ] as const;

    const payload: Record<string, string | number> = {
      memberId: form.memberId,
      notes: form.notes,
      recordedAt: new Date(form.recordedAt).toISOString(),
    };

    for (const field of numericFields) {
      if (form[field] !== "") {
        payload[field] = Number(form[field]);
      }
    }

    try {
      setSaving(true);

      if (editData) {
        await api.put(`/api/progress/${editData._id}`, payload);
        toast.success("Progress updated successfully.");
      } else {
        await api.post("/api/progress", payload);
        toast.success("Progress recorded successfully.");
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to save progress."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500";

  const fields = [
    { name: "weight", label: "Weight (kg)", required: true },
    { name: "height", label: "Height (cm)" },
    { name: "bodyFat", label: "Body Fat (%)" },
    { name: "chest", label: "Chest (cm)" },
    { name: "waist", label: "Waist (cm)" },
    { name: "hips", label: "Hips (cm)" },
    { name: "arms", label: "Arms (cm)" },
    { name: "thighs", label: "Thighs (cm)" },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-white/10 bg-[#111827] px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-white">
              {editData ? "Update Progress" : "Add Progress"}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Enter member fitness measurements.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Select Member *
            </label>

            <select
              name="memberId"
              value={form.memberId}
              onChange={handleChange}
              disabled={!!editData || loadingMembers}
              required
              className={inputClass}
            >
              <option value="">
                {loadingMembers ? "Loading members..." : "Choose a member"}
              </option>

              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.userId?.name || "Unknown Member"}{" "}
                  {member.userId?.email
                    ? `(${member.userId.email})`
                    : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  {field.label}
                  {"required" in field && field.required ? " *" : ""}
                </label>

                <input
                  type="number"
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  min={field.name === "bodyFat" ? 0 : 0.01}
                  max={field.name === "bodyFat" ? 100 : undefined}
                  step="any"
                  required={"required" in field && field.required}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  className={inputClass}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Recorded Date
            </label>
            <input
              type="date"
              name="recordedAt"
              value={form.recordedAt}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Notes
            </label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Add progress notes..."
              className={inputClass}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-white/10 px-5 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || loadingMembers}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              {saving ? "Saving..." : editData ? "Update Progress" : "Save Progress"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
