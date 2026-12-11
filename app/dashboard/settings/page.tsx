
"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Settings,
  Building2,
  Mail,
  Phone,
  Save,
  Loader2,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { isAxiosError } from "axios";

interface GymSettings {
  gymName: string;
  email: string;
  phone: string;
}

interface FieldErrors {
  gymName?: string;
  email?: string;
  phone?: string;
}

const initialForm: GymSettings = {
  gymName: "",
  email: "",
  phone: "",
};

export default function SettingsPage() {
  const [formData, setFormData] = useState<GymSettings>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/api/settings");

        if (response.data.success && response.data.data) {
          setFormData({
            gymName: response.data.data.gymName || "",
            email: response.data.data.email || "",
            phone: response.data.data.phone || "",
          });
        }
      } catch (error) {
        if (isAxiosError(error)) {
          toast.error(
            error.response?.data?.message ||
              "Failed to load gym settings."
          );
        } else {
          toast.error("Failed to load gym settings.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const validateForm = (data: GymSettings): FieldErrors => {
    const newErrors: FieldErrors = {};

    if (!data.gymName.trim()) {
      newErrors.gymName = "Gym name is required.";
    } else if (data.gymName.trim().length < 2) {
      newErrors.gymName = "Gym name must contain at least 2 characters.";
    }

    if (!data.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!data.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^\+?[0-9\s-]{10,16}$/.test(data.phone.trim())) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    return newErrors;
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    const updatedData: GymSettings = {
      ...formData,
      [name]: value,
    };

    setFormData(updatedData);

    if (hasSubmitted) {
      setErrors(validateForm(updatedData));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/api/settings", {
        gymName: formData.gymName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Gym settings updated successfully."
        );

        setFormData({
          gymName: response.data.data.gymName,
          email: response.data.data.email,
          phone: response.data.data.phone,
        });

        setErrors({});
        setHasSubmitted(false);
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Failed to update gym settings."
        );
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <Loader2 className="animate-spin text-emerald-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-slate-400 mt-2">
          Manage your gym information and preferences.
        </p>
      </div>

      <div className="max-w-3xl bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="text-emerald-400" size={24} />
          <h2 className="text-xl font-semibold">Gym Information</h2>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Gym Name
            </label>

            <div
              className={`flex items-center gap-3 bg-slate-800 rounded-lg px-4 py-3 border ${
                errors.gymName ? "border-red-500" : "border-transparent"
              }`}
            >
              <Building2 size={18} className="text-slate-400 shrink-0" />
              <input
                type="text"
                name="gymName"
                value={formData.gymName}
                onChange={handleChange}
                placeholder="Enter gym name"
                className="bg-transparent outline-none w-full text-white"
              />
            </div>

            {errors.gymName && (
              <p className="text-red-400 text-sm mt-1">{errors.gymName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Email Address
            </label>

            <div
              className={`flex items-center gap-3 bg-slate-800 rounded-lg px-4 py-3 border ${
                errors.email ? "border-red-500" : "border-transparent"
              }`}
            >
              <Mail size={18} className="text-slate-400 shrink-0" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                className="bg-transparent outline-none w-full text-white"
              />
            </div>

            {errors.email && (
              <p className="text-red-400 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Phone Number
            </label>

            <div
              className={`flex items-center gap-3 bg-slate-800 rounded-lg px-4 py-3 border ${
                errors.phone ? "border-red-500" : "border-transparent"
              }`}
            >
              <Phone size={18} className="text-slate-400 shrink-0" />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="bg-transparent outline-none w-full text-white"
              />
            </div>

            {errors.phone && (
              <p className="text-red-400 text-sm mt-1">{errors.phone}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed px-5 py-3 rounded-lg font-medium transition-colors"
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
