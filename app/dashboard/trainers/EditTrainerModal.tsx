
"use client";

import { useState } from "react";
import { X, Pencil, Check } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import Image from "next/image";
import cloudinaryImages from "@/lib/cloudinary-images";

interface Trainer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: number;
  salary: number;
  image: string;
  availability: "Available" | "Unavailable";
  status: "Active" | "Inactive";
}

interface EditTrainerModalProps {
  trainer: Trainer;
  onClose: () => void;
  onSuccess: () => void;
}

type FormData = {
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: string;
  salary: string;
  image: string;
  availability: "Available" | "Unavailable";
  status: "Active" | "Inactive";
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const trainerImageOptions = Object.entries(
  cloudinaryImages.trainers
).map(([key, url], index) => ({
  key,
  url,
  label: `Trainer Image ${index + 1}`,
}));

export default function EditTrainerModal({
  trainer,
  onClose,
  onSuccess,
}: EditTrainerModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState<FormData>({
    name: trainer.name,
    email: trainer.email,
    phone: trainer.phone,
    specialization: trainer.specialization,
    experience: String(trainer.experience),
    salary: String(trainer.salary),
    image: trainer.image || "",
    availability: trainer.availability,
    status: trainer.status,
  });

  const validateField = (name: keyof FormData, value: string) => {
    const trimmed = value.trim();

    switch (name) {
      case "name":
        if (!trimmed) return "Full name is required.";
        if (trimmed.length < 2) return "Name must be at least 2 characters.";
        break;

      case "email":
        if (!trimmed) return "Email is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
          return "Enter a valid email address.";
        }
        break;

      case "phone":
        if (!trimmed) return "Phone number is required.";
        if (!/^[6-9]\d{9}$/.test(trimmed)) {
          return "Enter a valid 10-digit Indian mobile number.";
        }
        break;

      case "specialization":
        if (!trimmed) return "Specialization is required.";
        if (trimmed.length < 2) {
          return "Specialization must be at least 2 characters.";
        }
        break;

      case "experience":
        if (!trimmed) return "Experience is required.";
        if (!Number.isFinite(Number(value)) || Number(value) < 0) {
          return "Experience must be a non-negative number.";
        }
        break;

      case "salary":
        if (
          trimmed &&
          (!Number.isFinite(Number(value)) || Number(value) < 0)
        ) {
          return "Salary must be a non-negative number.";
        }
        break;

      case "image":
        if (!trimmed) return "Please select a trainer image.";
        break;
    }

    return "";
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name } = e.target;
    let { value } = e.target;
    const field = name as keyof FormData;

    if (field === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validateField(field, value),
      }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const field = e.target.name as keyof FormData;

    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateField(field, formData[field]),
    }));
  };

  const handleImageSelect = (url: string) => {
    setFormData((prev) => ({ ...prev, image: url }));
    setFieldErrors((prev) => ({
      ...prev,
      image: "",
    }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const errors: FormErrors = {};

    (Object.keys(formData) as (keyof FormData)[]).forEach((field) => {
      const message = validateField(field, formData[field]);
      if (message) errors[field] = message;
    });

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    try {
      setSubmitting(true);

      const payload = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone,
        specialization: formData.specialization.trim(),
        experience: Number(formData.experience),
        salary: formData.salary.trim() ? Number(formData.salary) : 0,
      };

      const response = await api.put(
        `/api/trainers/${trainer._id}`,
        payload
      );

      if (response.data.success) {
        toast.success("Trainer updated successfully.");
        onSuccess();
        onClose();
      } else {
        setError(response.data.message || "Unable to update trainer.");
      }
    } catch (error) {
      if (isAxiosError(error)) {
        const responseData = error.response?.data;

        if (responseData?.errors?.email?.length) {
          setFieldErrors((prev) => ({
            ...prev,
            email: responseData.errors.email[0],
          }));
          setError("");
        } else {
          setError(
            responseData?.message ||
              "Unable to update trainer. Please try again."
          );
        }

        toast.error(
          responseData?.message || "Unable to update trainer."
        );
      } else {
        setError("Something went wrong. Please try again.");
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: keyof FormData) =>
    `w-full rounded-lg border ${
      fieldErrors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-slate-700 focus:border-emerald-500"
    } bg-slate-800 px-4 py-3 text-white outline-none transition`;

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  const renderFieldError = (field: keyof FormData) =>
    fieldErrors[field] ? (
      <p className="mt-1.5 text-xs text-red-400">
        {fieldErrors[field]}
      </p>
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/10 p-3">
              <Pencil className="text-blue-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">
                Edit Trainer
              </h2>
              <p className="text-sm text-slate-400">
                Update trainer information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Trainer Details
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Full Name *</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("name")}
                />
                {renderFieldError("name")}
              </div>

              <div>
                <label className={labelClass}>Email *</label>
                <input
                  type="text"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("email")}
                />
                {renderFieldError("email")}
              </div>

              <div>
                <label className={labelClass}>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("phone")}
                  maxLength={10}
                  inputMode="numeric"
                />
                {renderFieldError("phone")}
              </div>

              <div>
                <label className={labelClass}>Specialization *</label>
                <input
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("specialization")}
                />
                {renderFieldError("specialization")}
              </div>

              <div>
                <label className={labelClass}>Experience (Years) *</label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("experience")}
                  min="0"
                />
                {renderFieldError("experience")}
              </div>

              <div>
                <label className={labelClass}>Monthly Salary (₹)</label>
                <input
                  type="number"
                  name="salary"
                  value={formData.salary}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("salary")}
                  min="0"
                />
                {renderFieldError("salary")}
              </div>

              <div>
                <label className={labelClass}>Availability</label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                  className={inputClass("availability")}
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass("status")}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-lg font-semibold text-white">
              Trainer Profile Image *
            </h3>
            <p className="mb-4 text-sm text-slate-400">
              Select an image for this trainer. The current image is
              selected automatically.
            </p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {trainerImageOptions.map((option) => {
                const isSelected = formData.image === option.url;

                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => handleImageSelect(option.url)}
                    className={`relative overflow-hidden rounded-xl border-2 transition ${
                      isSelected
                        ? "border-emerald-500 ring-2 ring-emerald-500/30"
                        : "border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    <Image
                      src={option.url}
                      alt={option.label}
                      width={300}
                      height={360}
                      unoptimized
                      className="h-36 w-full object-cover"
                    />

                    <div className="flex items-center justify-between bg-slate-800 px-2 py-2">
                      <span className="text-xs text-slate-300">
                        {option.label}
                      </span>

                      {isSelected && (
                        <span className="rounded-full bg-emerald-500 p-1">
                          <Check size={13} className="text-white" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {renderFieldError("image")}
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Pencil size={18} />
              {submitting ? "Updating..." : "Update Trainer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
