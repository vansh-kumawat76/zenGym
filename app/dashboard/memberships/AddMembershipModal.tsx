
"use client";

import { useEffect, useState } from "react";
import { X, CreditCard, Plus, Trash2 } from "lucide-react";
import api from "@/lib/axios";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

type MembershipPlan = {
  _id: string;
  name: string;
  durationInDays: number;
  price: number;
  description?: string;
  features: string[];
  isActive: boolean;
};

type AddMembershipModalProps = {
  onClose: () => void;
  onSuccess: () => void;
  plan?: MembershipPlan | null;
};

type FormData = {
  name: string;
  durationInDays: string;
  price: string;
  description: string;
  features: string[];
  isActive: boolean;
};

type FormErrors = {
  name?: string;
  durationInDays?: string;
  price?: string;
  description?: string;
  features?: string;
};

export default function AddMembershipModal({
  onClose,
  onSuccess,
  plan,
}: AddMembershipModalProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    durationInDays: "",
    price: "",
    description: "",
    features: [""],
    isActive: true,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (plan) {
      setFormData({
        name: plan.name || "",
        durationInDays: String(plan.durationInDays ?? ""),
        price: String(plan.price ?? ""),
        description: plan.description || "",
        features: plan.features?.length ? plan.features : [""],
        isActive: plan.isActive,
      });
    }
  }, [plan]);

  const validateField = (
    field: keyof FormErrors,
    value: string
  ): string => {
    const trimmed = value.trim();

    switch (field) {
      case "name":
        if (!trimmed) return "Plan name is required.";
        if (trimmed.length < 2) {
          return "Plan name must be at least 2 characters.";
        }
        break;

      case "durationInDays": {
        const duration = Number(value);

        if (!trimmed) return "Duration is required.";
        if (!Number.isInteger(duration) || duration < 1) {
          return "Duration must be a positive whole number.";
        }
        break;
      }

      case "price": {
        const price = Number(value);

        if (!trimmed) return "Plan price is required.";
        if (!Number.isFinite(price) || price < 0) {
          return "Price must be a valid non-negative number.";
        }
        break;
      }

      case "description":
        if (value.length > 500) {
          return "Description cannot exceed 500 characters.";
        }
        break;
    }

    return "";
  };

  const validateFeatures = (features: string[]) => {
    const trimmedFeatures = features
      .map((feature) => feature.trim())
      .filter(Boolean);

    const normalizedFeatures = trimmedFeatures.map((feature) =>
      feature.toLowerCase()
    );

    if (new Set(normalizedFeatures).size !== normalizedFeatures.length) {
      return "Duplicate features are not allowed.";
    }

    return "";
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    (["name", "durationInDays", "price", "description"] as const).forEach(
      (field) => {
        const message = validateField(field, formData[field]);
        if (message) newErrors[field] = message;
      }
    );

    const featureError = validateFeatures(formData.features);

    if (featureError) {
      newErrors.features = featureError;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const field = name as keyof FormErrors;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (field in errors) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, value),
      }));
    }
  };

  
const handleBlur = (
  e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
) => {
  const field = e.target.name as keyof FormErrors;

  if (
    field === "name" ||
    field === "durationInDays" ||
    field === "price" ||
    field === "description"
  ) {
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, formData[field]),
    }));
  }
};


  const handleFeatureChange = (index: number, value: string) => {
    const updatedFeatures = formData.features.map((feature, i) =>
      i === index ? value : feature
    );

    setFormData((prev) => ({
      ...prev,
      features: updatedFeatures,
    }));

    if (errors.features) {
      setErrors((prev) => ({
        ...prev,
        features: validateFeatures(updatedFeatures),
      }));
    }
  };

  const addFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, ""],
    }));
  };

  const removeFeature = (index: number) => {
    const updatedFeatures = formData.features.filter(
      (_, i) => i !== index
    );

    setFormData((prev) => ({
      ...prev,
      features: updatedFeatures,
    }));

    setErrors((prev) => ({
      ...prev,
      features: validateFeatures(updatedFeatures),
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    const trimmedFeatures = formData.features
      .map((feature) => feature.trim())
      .filter(Boolean);

    const payload = {
      name: formData.name.trim(),
      durationInDays: Number(formData.durationInDays),
      price: Number(formData.price),
      description: formData.description.trim(),
      features: trimmedFeatures,
      isActive: formData.isActive,
    };

    try {
      setLoading(true);

      if (plan) {
        await api.put(`/api/memberships/${plan._id}`, payload);
        toast.success("Membership plan updated successfully.");
      } else {
        await api.post("/api/memberships", payload);
        toast.success("Membership plan created successfully.");
      }

      onSuccess();
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to save membership plan."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: keyof FormErrors) =>
    `w-full rounded-lg border ${
      errors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-slate-700 focus:border-emerald-500"
    } bg-slate-800 px-4 py-3 text-white outline-none transition`;

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  const renderError = (field: keyof FormErrors) =>
    errors[field] ? (
      <p className="mt-1.5 text-xs text-red-400">{errors[field]}</p>
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <CreditCard className="text-emerald-400" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">
                {plan ? "Edit Membership Plan" : "Add Membership Plan"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {plan
                  ? "Update your membership plan details."
                  : "Create a new gym membership plan."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 p-6"
        >
          <div>
            <label className={labelClass}>Plan Name *</label>

            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. Monthly Plan"
              maxLength={60}
              disabled={loading}
              className={inputClass("name")}
            />

            {renderError("name")}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Duration (Days) *</label>

              <input
                type="number"
                name="durationInDays"
                value={formData.durationInDays}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="30"
                min="1"
                step="1"
                disabled={loading}
                className={inputClass("durationInDays")}
              />

              {renderError("durationInDays")}
            </div>

            <div>
              <label className={labelClass}>Price (₹) *</label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="999"
                min="0"
                step="0.01"
                disabled={loading}
                className={inputClass("price")}
              />

              {renderError("price")}
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter plan description..."
              rows={3}
              maxLength={500}
              disabled={loading}
              className={`${inputClass("description")} resize-none`}
            />

            {renderError("description")}
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-300">
                Plan Features
              </label>

              <button
                type="button"
                onClick={addFeature}
                disabled={loading || formData.features.length >= 20}
                className="flex items-center gap-1 text-sm font-medium text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
              >
                <Plus size={16} />
                Add Feature
              </button>
            </div>

            <div className="space-y-3">
              {formData.features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={feature}
                    onChange={(e) =>
                      handleFeatureChange(index, e.target.value)
                    }
                    placeholder={`Feature ${index + 1}`}
                    maxLength={100}
                    disabled={loading}
                    className={`w-full rounded-lg border ${
                      errors.features
                        ? "border-red-500"
                        : "border-slate-700"
                    } bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-500`}
                  />

                  {formData.features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFeature(index)}
                      disabled={loading}
                      className="rounded-lg border border-slate-700 px-3 text-slate-400 transition hover:border-red-500 hover:text-red-400"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {renderError("features")}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/60 p-4">
            <div>
              <p className="font-medium text-white">Plan Status</p>
              <p className="mt-1 text-sm text-slate-400">
                Enable or disable this membership plan.
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  isActive: !prev.isActive,
                }))
              }
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                formData.isActive
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-red-500/15 text-red-400"
              }`}
            >
              {formData.isActive ? "Active" : "Inactive"}
            </button>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-5 py-3 font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : plan
                  ? "Update Plan"
                  : "Create Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
