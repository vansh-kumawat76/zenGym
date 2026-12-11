
"use client";

import { useCallback, useEffect, useState } from "react";
import { UserRoundPen } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import AddEditModal from "@/components/common/AddEditModal";

type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
};

type EditUserModalProps = {
  userId: string;
  onClose: () => void;
  onSuccess: () => void;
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
  });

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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "phone"
          ? value.replace(/\D/g, "").slice(0, 10)
          : value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    if (!name) {
      toast.error("Please enter the user's name.");
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.put(`/api/users/${userId}`, {
        name,
        email,
        phone,
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "User updated successfully."
        );
        onSuccess();
        onClose();
      } else {
        toast.error(response.data.message || "Unable to update user.");
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to update user. Please try again."
        );
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  };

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
          <ErrorMessage
            message={fetchError}
            onRetry={fetchUser}
          />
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
      description="Update user information."
      icon={<UserRoundPen size={22} />}
      submitting={submitting}
      submitText="Update User"
      submittingText="Updating..."
      maxWidth="max-w-md"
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
          placeholder="Enter full name"
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
        />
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
          placeholder="Enter email address"
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
        />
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
          placeholder="10-digit mobile number"
          maxLength={10}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
        />
      </div>
    </AddEditModal>
  );
}
