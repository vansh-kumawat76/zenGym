
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { X, Plus, Loader2 } from "lucide-react";
import { isAxiosError } from "axios";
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

interface ProgressForm {
  memberId: string;
  weight: string;
  height: string;
  bodyFat: string;
  chest: string;
  waist: string;
  hips: string;
  arms: string;
  thighs: string;
  notes: string;
  recordedAt: string;
}

type FormErrors = Partial<Record<keyof ProgressForm, string>>;

const initialForm: ProgressForm = {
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
};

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

const fields = [
  { name: "weight", label: "Weight (kg)" },
  { name: "height", label: "Height (cm)" },
  { name: "bodyFat", label: "Body Fat (%)" },
  { name: "chest", label: "Chest (cm)" },
  { name: "waist", label: "Waist (cm)" },
  { name: "hips", label: "Hips (cm)" },
  { name: "arms", label: "Arms (cm)" },
  { name: "thighs", label: "Thighs (cm)" },
] as const;

export default function ProgressModal({
  isOpen,
  onClose,
  onSuccess,
  editData,
}: ProgressModalProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProgressForm>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;

    setErrors({});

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
          : "",
      });
    } else {
      setForm({
        ...initialForm,
        recordedAt: new Date().toISOString().slice(0, 10),
      });
    }
  }, [isOpen, editData]);

  useEffect(() => {
    if (!isOpen) return;

    const fetchMembers = async () => {
      try {
        setLoadingMembers(true);

        const response = await api.get("/api/members");

        if (response.data.success) {
          setMembers(response.data.data || []);
        } else {
          toast.error(response.data.message || "Unable to load members.");
        }
      } catch (error) {
        if (isAxiosError(error)) {
          toast.error(
            error.response?.data?.message || "Unable to load members."
          );
        } else {
          toast.error("Something went wrong while loading members.");
        }
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [isOpen]);

  if (!isOpen) return null;

  const validateField = (
    field: keyof ProgressForm,
    value: string
  ): string => {
    if (field === "memberId") {
      return !editData && !value ? "Please select a member." : "";
    }

    if (field === "weight") {
      if (!value.trim()) return "Weight is required.";

      if (!Number.isFinite(Number(value)) || Number(value) < 1) {
        return "Weight must be at least 1 kg.";
      }

      return "";
    }

    if (field === "recordedAt") {
      if (value && Number.isNaN(new Date(value).getTime())) {
        return "Please enter a valid recorded date.";
      }

      return "";
    }

    if (numericFields.includes(field as (typeof numericFields)[number])) {
      if (!value.trim()) return "";

      const numberValue = Number(value);

      if (!Number.isFinite(numberValue)) {
        return "Please enter a valid number.";
      }

      if (numberValue < 0) {
        return "Value cannot be negative.";
      }

      if (field === "height" && editData && numberValue < 1) {
        return "Height must be at least 1 cm when updating.";
      }

      if (field === "bodyFat" && numberValue > 100) {
        return "Body fat cannot exceed 100%.";
      }
    }

    return "";
  };

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};

    const formFields: (keyof ProgressForm)[] = [
      "memberId",
      "weight",
      "height",
      "bodyFat",
      "chest",
      "waist",
      "hips",
      "arms",
      "thighs",
      "recordedAt",
    ];

    formFields.forEach((field) => {
      const error = validateField(field, form[field]);

      if (error) {
        newErrors[field] = error;
      }
    });

    return newErrors;
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const field = e.target.name as keyof ProgressForm;
    const value = e.target.value;

    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateField(field, value),
      }));
    }
  };

  const handleBlur = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const field = e.target.name as keyof ProgressForm;

    setErrors((previous) => ({
      ...previous,
      [field]: validateField(field, form[field]),
    }));
  };

  const getInputClass = (field: keyof ProgressForm) =>
    `w-full rounded-lg border ${
      errors[field] ? "border-red-500" : "border-white/10"
    } bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500`;

  const renderError = (field: keyof ProgressForm) =>
    errors[field] ? (
      <p className="mt-1.5 text-xs text-red-400">{errors[field]}</p>
    ) : null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload: Record<string, string | number> = {
      notes: form.notes.trim(),
    };

    if (!editData) {
      payload.memberId = form.memberId;
    }

    if (form.recordedAt) {
      payload.recordedAt = new Date(form.recordedAt).toISOString();
    }

    numericFields.forEach((field) => {
      if (form[field] !== "") {
        payload[field] = Number(form[field]);
      }
    });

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
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Unable to save progress."
        );
      } else {
        toast.error("Something went wrong while saving progress.");
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500";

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

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 p-6"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Select Member *
            </label>

            <select
              name="memberId"
              value={form.memberId}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={!!editData || loadingMembers}
              className={getInputClass("memberId")}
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

            {renderError("memberId")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  {field.label}
                  {field.name === "weight" ? " *" : ""}
                </label>

                <input
                  type="number"
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min={
                    field.name === "weight" ||
                    (field.name === "height" && !!editData)
                      ? 1
                      : 0
                  }
                  max={field.name === "bodyFat" ? 100 : undefined}
                  step="any"
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  className={getInputClass(field.name)}
                />

                {renderError(field.name)}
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
              onBlur={handleBlur}
              className={getInputClass("recordedAt")}
            />

            {renderError("recordedAt")}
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

              {saving
                ? "Saving..."
                : editData
                  ? "Update Progress"
                  : "Save Progress"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
