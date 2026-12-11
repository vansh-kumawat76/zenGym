
"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";

type DeleteUserModalProps = {
  userId: string;
  userName: string;
  onClose: () => void;
  onSuccess: () => void;
};

export default function DeleteUserModal({
  userId,
  userName,
  onClose,
  onSuccess,
}: DeleteUserModalProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);

      const response = await api.delete(`/api/users/${userId}`);

      if (response.data.success) {
        toast.success(
          response.data.message || "User deleted successfully."
        );
        onSuccess();
        onClose();
      } else {
        toast.error(
          response.data.message || "Unable to delete user."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to delete user. Please try again."
        );
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DeleteConfirmation
      isOpen={true}
      title="Delete User"
      message="Are you sure you want to delete this user? This action cannot be undone."
      itemName={userName}
      loading={loading}
      onConfirm={handleDelete}
      onClose={onClose}
    />
  );
}
