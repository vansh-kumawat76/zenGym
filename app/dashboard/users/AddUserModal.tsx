
"use client";

import { useState } from "react";
import { X, UserPlus } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { toast } from "react-toastify";

type AddUserModalProps = {
  onClose: () => void;
  onSuccess: () => void;
};

type FormErrors = {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
};

export default function AddUserModal({
  onClose,
  onSuccess,
}: AddUserModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "member",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Full name is required.";
        if (value.trim().length < 2)
          return "Name must contain at least 2 characters.";
        return "";

      case "email":
        if (!value.trim()) return "Email address is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          return "Please enter a valid email address.";
        return "";

      case "phone":
        if (!value) return "Phone number is required.";
        if (!/^[6-9]\d{9}$/.test(value))
          return "Enter a valid 10-digit Indian mobile number.";
        return "";

      case "password":
        if (!value) return "Password is required.";
        if (value.length < 8)
          return "Password must contain at least 8 characters.";
        return "";

      default:
        return "";
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setApiError("");

    if (name in errors) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

 const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const newErrors: FormErrors = {
    name: validateField("name", formData.name),
    email: validateField("email", formData.email),
    phone: validateField("phone", formData.phone),
    password: validateField("password", formData.password),
  };

  setErrors(newErrors);

  if (Object.values(newErrors).some(Boolean)) return;

  try {
    setSubmitting(true);
    setApiError("");

    const response = await api.post("/api/users", {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
    });

    if (response.data.success) {
      toast.success(response.data.message || "User created successfully.");
      onSuccess();
      onClose();
    } else {
      setApiError(response.data.message || "Unable to create user.");
    }
  } catch (error) {
    if (isAxiosError(error)) {
      const responseData = error.response?.data;

      if (responseData?.errors?.email?.length) {
        setErrors((prev) => ({
          ...prev,
          email: responseData.errors.email[0],
        }));
        setApiError("");
      } else {
        setApiError(
          responseData?.message || "Unable to create user. Please try again."
        );
      }

      toast.error(
        responseData?.message || "Unable to create user."
      );
    } else {
      setApiError("An unexpected error occurred.");
      toast.error("An unexpected error occurred.");
    }
  } finally {
    setSubmitting(false);
  }
};

  const inputClass = (field: keyof FormErrors) =>
    `w-full rounded-xl border ${
      errors[field] ? "border-red-500" : "border-slate-700"
    } bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <UserPlus size={22} className="text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">
                Add New User
              </h2>
              <p className="text-sm text-slate-400">
                Enter user details below.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          {apiError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {apiError}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={() =>
                setErrors((prev) => ({
                  ...prev,
                  name: validateField("name", formData.name),
                }))
              }
              placeholder="Enter full name"
              className={inputClass("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email Address
            </label>
            <input
              type="text"
              inputMode="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={() =>
                setErrors((prev) => ({
                  ...prev,
                  email: validateField("email", formData.email),
                }))
              }
              placeholder="Enter email address"
              className={inputClass("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={() =>
                setErrors((prev) => ({
                  ...prev,
                  phone: validateField("phone", formData.phone),
                }))
              }
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              inputMode="numeric"
              className={inputClass("phone")}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={() =>
                setErrors((prev) => ({
                  ...prev,
                  password: validateField("password", formData.password),
                }))
              }
              placeholder="Enter password"
              className={inputClass("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              User Role
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            >
              <option value="member">Member</option>
              <option value="trainer">Trainer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus size={17} />
              {submitting ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
