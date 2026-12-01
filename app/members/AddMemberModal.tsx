
"use client";

import { useEffect, useState } from "react";
import { X, UserPlus } from "lucide-react";
import api from "@/lib/axios";
import { isAxiosError } from "axios";
type AddMemberModalProps = {
  onClose: () => void;
  onSuccess: () => void;
};

type User = {
  _id: string;
  name: string;
  email: string;
};

type MembershipPlan = {
  _id: string;
  name: string;
  price: number;
  durationInDays: number;
};

export default function AddMemberModal({
  onClose,
  onSuccess,
}: AddMemberModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    userId: "",
    dateOfBirth: "",
    gender: "male",
    address: "",
    membershipPlanId: "",
    membershipStartDate: new Date().toLocaleDateString("en-CA"),
    emergencyName: "",
    emergencyPhone: "",
    emergencyRelationship: "",
  });

  // Fetch Users and Membership Plans
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setLoading(true);
        setError("");

        const [usersResponse, plansResponse] = await Promise.all([
         api.get("/api/members/available-users"),
          api.get("/api/memberships"),
        ]);

        setUsers(usersResponse.data.data);
        setPlans(plansResponse.data.data);
      } catch {
        setError("Unable to load users and membership plans.");
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  // Handle Input Changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Calculate Membership End Date
  const calculateEndDate = () => {
    const selectedPlan = plans.find(
      (plan) => plan._id === formData.membershipPlanId
    );

    if (!selectedPlan || !formData.membershipStartDate) {
      return "";
    }

    const startDate = new Date(
      `${formData.membershipStartDate}T00:00:00`
    );

    startDate.setDate(
      startDate.getDate() + selectedPlan.durationInDays
    );

    return startDate.toLocaleDateString("en-CA");
  };

  // Submit Member Form
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const membershipEndDate = calculateEndDate();

      const payload = {
        userId: formData.userId,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address,
        membershipPlanId: formData.membershipPlanId,
        membershipStartDate: formData.membershipStartDate,
        membershipEndDate,
        membershipStatus: "active",
        emergencyContact: {
          name: formData.emergencyName,
          phone: formData.emergencyPhone,
          relationship: formData.emergencyRelationship,
        },
      };

      const response = await api.post("/api/members", payload);

      if (response.data.success) {
        onSuccess();
        onClose();
      } else {
        setError(
          response.data.message || "Unable to create member."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
          "Unable to create member. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-emerald-500";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-3">
              <UserPlus className="text-emerald-400" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Add New Member
              </h2>
              <p className="text-sm text-slate-400">
                Register a new gym member.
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

        {/* Loading */}
        {loading ? (
          <div className="py-12 text-center text-slate-400">
            Loading users and membership plans...
          </div>
        ) : error && users.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-lg bg-slate-700 px-4 py-2 text-white"
            >
              Close
            </button>
          </div>
        ) : users.length === 0 || plans.length === 0 ? (
          <p className="py-8 text-center text-slate-400">
            Please create at least one user and one membership plan first.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Account Details */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">
                Member Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div className="md:col-span-2">
                  <label className={labelClass}>Select User *</label>
                  <select
                    name="userId"
                    value={formData.userId}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Choose a user</option>
                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Date of Birth *</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Gender *</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className={inputClass}
                    rows={2}
                    placeholder="Enter member address"
                    required
                  />
                </div>

              </div>
            </div>

            {/* Membership Details */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">
                Membership Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Membership Plan *
                  </label>
                  <select
                    name="membershipPlanId"
                    value={formData.membershipPlanId}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Choose a membership plan</option>
                    {plans.map((plan) => (
                      <option key={plan._id} value={plan._id}>
                        {plan.name} - ₹{plan.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Membership Start Date *
                  </label>
                  <input
                    type="date"
                    name="membershipStartDate"
                    value={formData.membershipStartDate}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Membership End Date
                  </label>
                  <input
                    type="date"
                    value={calculateEndDate()}
                    className={`${inputClass} cursor-not-allowed opacity-70`}
                    readOnly
                  />
                </div>

              </div>
            </div>

            {/* Emergency Contact */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">
                Emergency Contact
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <label className={labelClass}>Contact Name *</label>
                  <input
                    type="text"
                    name="emergencyName"
                    value={formData.emergencyName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter contact name"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Contact Phone *</label>
                  <input
                    type="tel"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Relationship *</label>
                  <input
                    type="text"
                    name="emergencyRelationship"
                    value={formData.emergencyRelationship}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. Brother, Sister, Father"
                    required
                  />
                </div>

              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            {/* Actions */}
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
                {submitting ? "Creating..." : "Create Member"}
              </button>
            </div>

          </form>
        )}
      </div>
    </div>
  );
}
