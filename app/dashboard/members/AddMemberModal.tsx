
"use client";

import { useEffect, useState } from "react";
import { X, UserPlus } from "lucide-react";
import api from "@/lib/axios";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
type AddMemberModalProps = {
  onClose: () => void;
  onSuccess: () => void;
  member?: {
    _id: string;
    userId: {
      _id?: string;
      name: string;
      email: string;
      phone: string;
    } | null;
    membershipPlanId: {
      _id?: string;
      name: string;
      durationInDays: number;
      price: number;
    } | null;
    dateOfBirth: string;
    gender: string;
    address: string;
    emergencyContact: {
      name: string;
      phone: string;
      relationship: string;
    };
    membershipStartDate: string;
    membershipEndDate: string;
    membershipStatus: string;
  } | null;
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
  isActive: boolean;
};

type FormData = {
  userId: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  membershipPlanId: string;
  membershipStartDate: string;
  emergencyName: string;
  emergencyPhone: string;
  emergencyRelationship: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDateForInput = (date?: string) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getInitialFormData = (): FormData => ({
  userId: "",
  dateOfBirth: "",
  gender: "male",
  address: "",
  membershipPlanId: "",
  membershipStartDate: getTodayDate(),
  emergencyName: "",
  emergencyPhone: "",
  emergencyRelationship: "",
});

export default function AddMemberModal({
  onClose,
  onSuccess,
  member = null,
}: AddMemberModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState<FormData>(
    getInitialFormData()
  );

  // Prefill form when editing
  useEffect(() => {
    if (!member) {
      setFormData(getInitialFormData());
      setFieldErrors({});
      return;
    }

    setFormData({
      userId: member.userId?._id || "",
      dateOfBirth: formatDateForInput(member.dateOfBirth),
      gender: member.gender || "male",
      address: member.address || "",
      membershipPlanId: member.membershipPlanId?._id || "",
      membershipStartDate: formatDateForInput(
        member.membershipStartDate
      ),
      emergencyName: member.emergencyContact?.name || "",
      emergencyPhone: member.emergencyContact?.phone || "",
      emergencyRelationship:
        member.emergencyContact?.relationship || "",
    });

    setFieldErrors({});
  }, [member]);

  // Fetch available users and membership plans
  useEffect(() => {
    let isMounted = true;

    const fetchDropdownData = async () => {
      try {
        setLoading(true);
        setError("");

        const [usersResponse, plansResponse] = await Promise.all([
          api.get("/api/members/available-users"),
          api.get("/api/memberships"),
        ]);

        if (!isMounted) return;

        const availableUsers: User[] = usersResponse.data.data || [];
        const allPlans: MembershipPlan[] = plansResponse.data.data || [];

        const currentPlanId = member?.membershipPlanId?._id;

        setUsers(availableUsers);

        setPlans(
          allPlans.filter(
            (plan) => plan.isActive || plan._id === currentPlanId
          )
        );
      } catch (error) {
        if (!isMounted) return;

        if (isAxiosError(error)) {
          setError(
            error.response?.data?.message ||
              "Unable to load users and membership plans."
          );
        } else {
          setError("Unable to load users and membership plans.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDropdownData();

    return () => {
      isMounted = false;
    };
  }, [member]);

  // Validate individual fields
  const validateField = (
    name: keyof FormData,
    value: string
  ): string => {
    const trimmedValue = value.trim();

    switch (name) {
      case "userId":
        if (!trimmedValue) return "Please select a user.";
        break;

      case "dateOfBirth":
        if (!trimmedValue) return "Date of birth is required.";
        if (trimmedValue > getTodayDate()) {
          return "Date of birth cannot be in the future.";
        }
        break;

      case "gender":
        if (!["male", "female", "other"].includes(value)) {
          return "Please select a valid gender.";
        }
        break;

      case "address":
        if (!trimmedValue) return "Address is required.";
        if (trimmedValue.length < 5) {
          return "Address must be at least 5 characters.";
        }
        break;

      case "membershipPlanId":
        if (!trimmedValue) return "Please select a membership plan.";
        break;

      case "membershipStartDate":
        if (!trimmedValue) return "Membership start date is required.";
        break;

      case "emergencyName":
        if (!trimmedValue) return "Contact name is required.";
        if (trimmedValue.length < 2) {
          return "Contact name must be at least 2 characters.";
        }
        break;

      case "emergencyPhone":
        if (!trimmedValue) return "Contact phone is required.";
        if (!/^[6-9]\d{9}$/.test(trimmedValue)) {
          return "Enter a valid 10-digit Indian mobile number.";
        }
        break;

      case "emergencyRelationship":
        if (!trimmedValue) return "Relationship is required.";
        if (trimmedValue.length < 2) {
          return "Relationship must be at least 2 characters.";
        }
        break;
    }

    return "";
  };

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name } = e.target;
    let { value } = e.target;

    const fieldName = name as keyof FormData;

    if (fieldName === "emergencyPhone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    setError("");

    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldName]: validateField(fieldName, value),
      }));
    }
  };

  // Validate field on blur
  const handleBlur = (
    e: React.FocusEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const name = e.target.name as keyof FormData;
    const message = validateField(name, formData[name]);

    setFieldErrors((prev) => ({
      ...prev,
      [name]: message,
    }));
  };

  // Calculate membership end date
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

    if (Number.isNaN(startDate.getTime())) {
      return "";
    }

    startDate.setDate(
      startDate.getDate() + selectedPlan.durationInDays
    );

    const year = startDate.getFullYear();
    const month = String(startDate.getMonth() + 1).padStart(2, "0");
    const day = String(startDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Submit member form
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    const errors: FormErrors = {};

    (Object.keys(formData) as (keyof FormData)[]).forEach((field) => {
      const message = validateField(field, formData[field]);

      if (message) {
        errors[field] = message;
      }
    });

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const membershipEndDate = calculateEndDate();

    if (!membershipEndDate) {
      setError("Unable to calculate membership end date.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        userId: formData.userId,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address.trim(),

        ...(member
          ? formData.membershipPlanId !==
            member.membershipPlanId?._id
            ? { membershipPlanId: formData.membershipPlanId }
            : {}
          : { membershipPlanId: formData.membershipPlanId }),

        membershipStartDate: formData.membershipStartDate,
        membershipEndDate,
        membershipStatus: member?.membershipStatus || "active",

        emergencyContact: {
          name: formData.emergencyName.trim(),
          phone: formData.emergencyPhone,
          relationship: formData.emergencyRelationship.trim(),
        },
      };

      const response = member
        ? await api.put(`/api/members/${member._id}`, payload)
        : await api.post("/api/members", payload);

       if (response.data.success) {
  toast.success(
    member
      ? "Member updated successfully."
      : "Member created successfully."
  );

  onSuccess();
  onClose();
}
        else {
        setError(
          response.data.message ||
            (member
              ? "Unable to update member."
              : "Unable to create member.")
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            (member
              ? "Unable to update member. Please try again."
              : "Unable to create member. Please try again.")
        );
      } else {
        setError("Something went wrong. Please try again.");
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
    } bg-slate-800 px-4 py-3 text-white outline-none transition disabled:cursor-not-allowed disabled:opacity-60`;

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  const renderFieldError = (field: keyof FormData) =>
    fieldErrors[field] ? (
      <p className="mt-1.5 text-xs text-red-400">
        {fieldErrors[field]}
      </p>
    ) : null;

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
                {member ? "Edit Member" : "Add New Member"}
              </h2>

              <p className="text-sm text-slate-400">
                {member
                  ? "Update member information."
                  : "Register a new gym member."}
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
        ) : error && (plans.length === 0 || (!member && users.length === 0)) ? (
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
        ) : ((!member && users.length === 0) || plans.length === 0) ? (
          <p className="py-8 text-center text-slate-400">
            Please create at least one user and one active membership plan first.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6"
          >
            {/* Member Details */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">
                Member Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Select User *
                  </label>

                  <select
                    name="userId"
                    value={formData.userId}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("userId")}
                    disabled={!!member}
                  >
                    <option value="">Choose a user</option>

                    {member?.userId?._id &&
                      !users.some(
                        (user) => user._id === member.userId?._id
                      ) && (
                        <option value={member.userId._id}>
                          {member.userId.name} ({member.userId.email})
                        </option>
                      )}

                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>

                  {renderFieldError("userId")}
                </div>

                <div>
                  <label className={labelClass}>
                    Date of Birth *
                  </label>

                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    max={getTodayDate()}
                    className={inputClass("dateOfBirth")}
                  />

                  {renderFieldError("dateOfBirth")}
                </div>

                <div>
                  <label className={labelClass}>
                    Gender *
                  </label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("gender")}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>

                  {renderFieldError("gender")}
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Address *
                  </label>

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("address")}
                    rows={2}
                    placeholder="Enter member address"
                  />

                  {renderFieldError("address")}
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
                    onBlur={handleBlur}
                    className={inputClass("membershipPlanId")}
                  >
                    <option value="">
                      Choose a membership plan
                    </option>

                    {plans.map((plan) => (
                      <option
                        key={plan._id}
                        value={plan._id}
                        disabled={!plan.isActive}
                      >
                        {plan.name} - ₹{plan.price}
                        {!plan.isActive
                          ? " (Inactive - Current Plan)"
                          : ""}
                      </option>
                    ))}
                  </select>

                  {renderFieldError("membershipPlanId")}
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
                    onBlur={handleBlur}
                    className={inputClass("membershipStartDate")}
                  />

                  {renderFieldError("membershipStartDate")}
                </div>

                <div>
                  <label className={labelClass}>
                    Membership End Date
                  </label>

                  <input
                    type="date"
                    value={calculateEndDate()}
                    className={`${inputClass("membershipStartDate")} cursor-not-allowed opacity-70`}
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
                  <label className={labelClass}>
                    Contact Name *
                  </label>

                  <input
                    type="text"
                    name="emergencyName"
                    value={formData.emergencyName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("emergencyName")}
                    placeholder="Enter contact name"
                  />

                  {renderFieldError("emergencyName")}
                </div>

                <div>
                  <label className={labelClass}>
                    Contact Phone *
                  </label>

                  <input
                    type="tel"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("emergencyPhone")}
                    placeholder="Enter 10-digit phone number"
                    maxLength={10}
                    inputMode="numeric"
                  />

                  {renderFieldError("emergencyPhone")}
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Relationship *
                  </label>

                  <input
                    type="text"
                    name="emergencyRelationship"
                    value={formData.emergencyRelationship}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("emergencyRelationship")}
                    placeholder="e.g. Brother, Sister, Father"
                  />

                  {renderFieldError("emergencyRelationship")}
                </div>
              </div>
            </div>

            {/* API Error */}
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

                {submitting
                  ? member
                    ? "Updating..."
                    : "Creating..."
                  : member
                    ? "Update Member"
                    : "Create Member"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
