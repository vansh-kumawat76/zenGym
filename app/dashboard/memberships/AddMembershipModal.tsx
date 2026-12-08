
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

export default function AddMembershipModal({
  onClose,
  onSuccess,
  plan,
}: AddMembershipModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    durationInDays: "",
    price: "",
    description: "",
    features: [""],
    isActive: true,
  });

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

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((feature, i) =>
        i === index ? value : feature
      ),
    }));
  };

  const addFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, ""],
    }));
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();

    if (!trimmedName) {
      toast.error("Please enter a plan name.");
      return;
    }

    const duration = Number(formData.durationInDays);

    if (
      formData.durationInDays.trim() === "" ||
      !Number.isInteger(duration) ||
      duration < 1
    ) {
      toast.error("Duration must be a positive whole number of days.");
      return;
    }

    const price = Number(formData.price);

    if (
      formData.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      toast.error("Please enter a valid non-negative plan price.");
      return;
    }

    const trimmedFeatures = formData.features
      .map((feature) => feature.trim())
      .filter(Boolean);

    const uniqueFeatures = [
      ...new Set(trimmedFeatures.map((feature) => feature.toLowerCase())),
    ];

    if (uniqueFeatures.length !== trimmedFeatures.length) {
      toast.error("Duplicate features are not allowed.");
      return;
    }

    const payload = {
      name: trimmedName,
      durationInDays: duration,
      price,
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Plan Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Plan Name *
            </label>

            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Monthly Plan"
              maxLength={60}
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-emerald-500"
            />
          </div>

          {/* Duration and Price */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Duration (Days) *
              </label>

              <input
                type="number"
                name="durationInDays"
                value={formData.durationInDays}
                onChange={handleChange}
                placeholder="30"
                min="1"
                step="1"
                required
                disabled={loading}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Price (₹) *
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="999"
                min="0"
                step="0.01"
                required
                disabled={loading}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter plan description..."
              rows={3}
              maxLength={500}
              disabled={loading}
              className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
            />
          </div>

          {/* Features */}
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
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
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
          </div>

          {/* Plan Status */}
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

          {/* Footer */}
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
