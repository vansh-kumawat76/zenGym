
"use client";

import { useCallback, useEffect, useState } from "react";
import { UserRoundPen } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import AddEditModal from "@/components/common/AddEditModal";
import { toast } from "react-toastify";
type UserRole = "admin" | "trainer" | "member";

type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
};

type EditUserModalProps = {
  userId: string;
  onClose: () => void;
  onSuccess: () => void;
};

type FormErrors = {
  name?: string;
  email?: string;
  phone?: string;
};

export default function EditUserModal({
  userId,
  onClose,
  onSuccess,
}: EditUserModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "member" as UserRole,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError("");

      const response = await api.get(`/api/users/${userId}`);
      const user: User = response.data.data;

      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "member",
      });
    } catch (error) {
      if (isAxiosError(error)) {
        setFetchError(
          error.response?.data?.message ||
            "Unable to load user details."
        );
      } else {
        setFetchError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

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

      default:
        return "";
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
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

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const newErrors: FormErrors = {
      name: validateField("name", formData.name),
      email: validateField("email", formData.email),
      phone: validateField("phone", formData.phone),
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    try {
      setSubmitting(true);
      setApiError("");

      const response = await api.put(`/api/users/${userId}`, {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        role: formData.role,
      });

      if (response.data.success) {
        onSuccess();
        onClose();
      } else {
        setApiError(
          response.data.message || "Unable to update user."
        );
      }
    }  catch (error) {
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
        responseData?.message ||
          "Unable to update user. Please try again."
      );
    }

    toast.error(
      responseData?.message || "Unable to update user."
    );
  } else {
    setApiError("An unexpected error occurred.");
    toast.error("Something went wrong. Please try again.");
  }
} finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: keyof FormErrors) =>
    `w-full rounded-xl border ${
      errors[field] ? "border-red-500" : "border-slate-700"
    } bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500`;

  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70">
        <Loading />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <ErrorMessage message={fetchError} onRetry={fetchUser} />
          <button
            type="button"
            onClick={onClose}
            className="mt-4 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <AddEditModal
      isOpen={true}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Edit User"
      description="Update user information and assigned role."
      icon={<UserRoundPen size={22} />}
      submitting={submitting}
      submitText="Update User"
      submittingText="Updating..."
      maxWidth="max-w-md"
      error={apiError}
    >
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
          placeholder="10-digit mobile number"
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
          Assign Role
        </label>

        <select
          value={formData.role}
          onChange={(e) => {
            setFormData((prev) => ({
              ...prev,
              role: e.target.value as UserRole,
            }));
            setApiError("");
          }}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
        >
          <option value="member">Member</option>
          <option value="trainer">Trainer</option>
          <option value="admin">Admin</option>
        </select>

        <p className="mt-2 text-xs text-slate-500">
          Select the role that should be assigned to this user.
        </p>
      </div>
    </AddEditModal>
  );
}
