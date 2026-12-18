
"use client";

import { useState } from "react";
import Image from "next/image";
import { X, UserPlus, Check } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import cloudinaryImages from "@/lib/cloudinary-images";

type AddTrainerModalProps = {
  onClose: () => void;
  onSuccess: () => void;
};

type FormData = {
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: string;
  salary: string;
  availability: "Available" | "Unavailable";
  status: "Active" | "Inactive";
  image: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const trainerImageOptions = Object.entries(cloudinaryImages.trainers).map(
  ([key, url], index) => ({
    key,
    url,
    label: `Trainer Image ${index + 1}`,
  })
);

export default function AddTrainerModal({
  onClose,
  onSuccess,
}: AddTrainerModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    experience: "",
    salary: "",
    availability: "Available",
    status: "Active",
    image: "",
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
        image: formData.image,
      };

      const response = await api.post("/api/trainers", payload);

      if (response.data.success) {
        toast.success("Trainer created successfully.");
        onSuccess();
        onClose();
      } else {
        setError(response.data.message || "Unable to create trainer.");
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
              "Unable to create trainer. Please try again."
          );
        }

        toast.error(
          responseData?.message || "Unable to create trainer."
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
            <div className="rounded-lg bg-emerald-500/10 p-3">
              <UserPlus className="text-emerald-400" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Add New Trainer
              </h2>
              <p className="text-sm text-slate-400">
                Register a new gym trainer.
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
                  placeholder="Enter trainer name"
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
                  placeholder="Enter email"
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
                  placeholder="Enter phone number"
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
                  placeholder="e.g. Strength Training"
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

          {/* Trainer Image Selection */}
          <div>
            <label className={labelClass}>Select Trainer Image *</label>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {trainerImageOptions.map((option) => {
                const selected = formData.image === option.url;

                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        image: option.url,
                      }));

                      setFieldErrors((prev) => ({
                        ...prev,
                        image: "",
                      }));

                      setError("");
                    }}
                    className={`group relative overflow-hidden rounded-xl border-2 transition ${
                      selected
                        ? "border-emerald-500 ring-2 ring-emerald-500/30"
                        : "border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    <div className="relative aspect-[3/4] w-full">
                      <Image
                        src={option.url}
                        alt={option.label}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex items-center justify-between bg-slate-800 px-2 py-2">
                      <span className="text-xs text-slate-300">
                        {option.label}
                      </span>

                      {selected && (
                        <Check
                          size={16}
                          className="text-emerald-400"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {renderFieldError("image")}

            {formData.image && (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                <p className="mb-2 text-sm font-medium text-emerald-400">
                  Selected Trainer Image
                </p>

                <div className="relative h-36 w-28 overflow-hidden rounded-lg">
                  <Image
                    src={formData.image}
                    alt="Selected trainer"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              </div>
            )}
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
              <UserPlus size={18} />
              {submitting ? "Creating..." : "Create Trainer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
