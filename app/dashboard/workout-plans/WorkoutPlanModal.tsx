
"use client";

import { useEffect, useState } from "react";
import { X, Dumbbell, Plus, Trash2, Search, Users } from "lucide-react";
import api from "@/lib/axios";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

type Exercise = {
  name: string;
  sets: number;
  reps: number;
  restInSeconds: number;
  notes: string;
};

type MemberOption = {
  _id: string;
  userId?: {
    name?: string;
    email?: string;
  } | null;
};

export type WorkoutPlan = {
  _id: string;
  name: string;
  description: string;
  goal: "weight-loss" | "muscle-gain" | "general-fitness";
  difficulty: "beginner" | "intermediate" | "advanced";
  durationInWeeks: number;
  exercises: Exercise[];
  isActive: boolean;
  assignedMembers?: Array<string | { _id: string }>;
  createdBy?: {
    name: string;
    email: string;
  };
  createdAt?: string;
};

type WorkoutPlanModalProps = {
  plan?: WorkoutPlan | null;
  onClose: () => void;
  onSuccess: () => void;
};

const emptyExercise: Exercise = {
  name: "",
  sets: 3,
  reps: 12,
  restInSeconds: 60,
  notes: "",
};

const initialFormData = {
  name: "",
  description: "",
  goal: "general-fitness" as WorkoutPlan["goal"],
  difficulty: "beginner" as WorkoutPlan["difficulty"],
  durationInWeeks: 4,
  exercises: [{ ...emptyExercise }],
  isActive: true,
  assignedMembers: [] as string[],
};

export default function WorkoutPlanModal({
  plan = null,
  onClose,
  onSuccess,
}: WorkoutPlanModalProps) {
  const [formData, setFormData] = useState(initialFormData);
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Load members and existing workout plan assignments
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoadingMembers(true);

      try {
        const membersResponse = await api.get("/api/members");

        if (!membersResponse.data.success) {
          throw new Error(
            membersResponse.data.message || "Unable to load members."
          );
        }

        if (cancelled) return;

        setMembers(membersResponse.data.data || []);

        let existingPlan = plan;

        // Fetch complete plan details to get existing assignments
        if (plan?._id) {
          const planResponse = await api.get(
            `/api/workout-plans/${plan._id}`
          );

          if (!planResponse.data.success) {
            throw new Error(
              planResponse.data.message || "Unable to load workout plan."
            );
          }

          existingPlan = planResponse.data.data;
        }

        if (cancelled) return;

        if (existingPlan) {
          const assignedIds = (existingPlan.assignedMembers || []).map(
            (member) =>
              typeof member === "string" ? member : member._id
          );

          setFormData({
            name: existingPlan.name || "",
            description: existingPlan.description || "",
            goal: existingPlan.goal,
            difficulty: existingPlan.difficulty,
            durationInWeeks: existingPlan.durationInWeeks,
            exercises:
              existingPlan.exercises?.length > 0
                ? existingPlan.exercises.map((exercise) => ({
                    name: exercise.name || "",
                    sets: exercise.sets,
                    reps: exercise.reps,
                    restInSeconds: exercise.restInSeconds ?? 60,
                    notes: exercise.notes || "",
                  }))
                : [{ ...emptyExercise }],
            isActive: existingPlan.isActive,
            assignedMembers: assignedIds,
          });
        } else {
          setFormData({
            ...initialFormData,
            exercises: [{ ...emptyExercise }],
            assignedMembers: [],
          });
        }

        setFieldErrors({});
        setHasSubmitted(false);
        setError("");
      } catch (err) {
        let message = "Unable to load members. Please try again.";

        if (isAxiosError(err)) {
          message = err.response?.data?.message || message;
        } else if (err instanceof Error) {
          message = err.message;
        }

        if (!cancelled) {
          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setLoadingMembers(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [plan]);

  // Validation
  const validateForm = (data: typeof formData) => {
    const errors: Record<string, string> = {};

    if (!data.name.trim()) {
      errors.name = "Plan name is required.";
    } else if (data.name.trim().length < 2) {
      errors.name = "Plan name must be at least 2 characters.";
    }

    if (
      !Number.isInteger(data.durationInWeeks) ||
      data.durationInWeeks < 1
    ) {
      errors.durationInWeeks = "Duration must be at least 1 week.";
    }

    if (data.exercises.length === 0) {
      errors.exercises = "At least one exercise is required.";
    }

    data.exercises.forEach((exercise, index) => {
      if (!exercise.name.trim()) {
        errors[`exercise-${index}-name`] = "Exercise name is required.";
      }

      if (!Number.isInteger(exercise.sets) || exercise.sets < 1) {
        errors[`exercise-${index}-sets`] = "Sets must be at least 1.";
      }

      if (!Number.isInteger(exercise.reps) || exercise.reps < 1) {
        errors[`exercise-${index}-reps`] = "Reps must be at least 1.";
      }

      if (
        !Number.isInteger(exercise.restInSeconds) ||
        exercise.restInSeconds < 0
      ) {
        errors[`exercise-${index}-rest`] =
          "Rest must be zero or greater.";
      }
    });

    return errors;
  };

  // Basic input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;

    const updatedData = {
      ...formData,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : type === "number"
            ? Number(value)
            : value,
    };

    setFormData(updatedData);

    if (hasSubmitted) {
      setFieldErrors(validateForm(updatedData));
    }
  };

  // Exercise changes
  const handleExerciseChange = (
    index: number,
    field: keyof Exercise,
    value: string
  ) => {
    const updatedData = {
      ...formData,
      exercises: formData.exercises.map((exercise, i) =>
        i === index
          ? {
              ...exercise,
              [field]:
                field === "name" || field === "notes"
                  ? value
                  : Number(value),
            }
          : exercise
      ),
    };

    setFormData(updatedData);

    if (hasSubmitted) {
      setFieldErrors(validateForm(updatedData));
    }
  };

  // Toggle member assignment
  const toggleMember = (memberId: string) => {
    setFormData((previous) => ({
      ...previous,
      assignedMembers: previous.assignedMembers.includes(memberId)
        ? previous.assignedMembers.filter((id) => id !== memberId)
        : [...previous.assignedMembers, memberId],
    }));
  };

  // Add exercise
  const addExercise = () => {
    const updatedData = {
      ...formData,
      exercises: [...formData.exercises, { ...emptyExercise }],
    };

    setFormData(updatedData);

    if (hasSubmitted) {
      setFieldErrors(validateForm(updatedData));
    }
  };

  // Remove exercise
  const removeExercise = (index: number) => {
    const updatedData = {
      ...formData,
      exercises: formData.exercises.filter((_, i) => i !== index),
    };

    setFormData(updatedData);

    if (hasSubmitted) {
      setFieldErrors(validateForm(updatedData));
    }
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setHasSubmitted(true);

    const validationErrors = validateForm(formData);
    setFieldErrors(validationErrors);
    setError("");

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setSubmitting(true);

      const payload = {
        ...formData,
        name: formData.name.trim(),
        description: formData.description.trim(),
        exercises: formData.exercises.map((exercise) => ({
          ...exercise,
          name: exercise.name.trim(),
          notes: exercise.notes.trim(),
        })),
      };

      const response = plan
        ? await api.put(`/api/workout-plans/${plan._id}`, payload)
        : await api.post("/api/workout-plans", payload);

      if (response.data.success) {
        toast.success(
          plan
            ? "Workout plan updated successfully."
            : "Workout plan created successfully."
        );

        onSuccess();
        onClose();
      } else {
        const message =
          response.data.message ||
          "Unable to save workout plan. Please try again.";

        setError(message);
        toast.error(message);
      }
    } catch (err) {
      let message = "Something went wrong. Please try again.";

      if (isAxiosError(err)) {
        message =
          err.response?.data?.message ||
          "Unable to save workout plan. Please try again.";
      }

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMembers = members.filter((member) => {
    const name = member.userId?.name || "";
    const email = member.userId?.email || "";
    const search = memberSearch.toLowerCase();

    return (
      name.toLowerCase().includes(search) ||
      email.toLowerCase().includes(search)
    );
  });

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-emerald-500";

  const getInputClass = (hasError: boolean) =>
    `${inputClass} ${
      hasError ? "border-red-500 focus:border-red-500" : ""
    }`;

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";
  const errorClass = "mt-1 text-sm text-red-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-3">
              <Dumbbell size={24} className="text-emerald-400" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                {plan ? "Edit Workout Plan" : "Create Workout Plan"}
              </h2>

              <p className="text-sm text-slate-400">
                {plan
                  ? "Update your workout program and member assignments."
                  : "Create a workout program and assign members."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Basic Details */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Basic Details
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>Plan Name *</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={getInputClass(!!fieldErrors.name)}
                  placeholder="e.g. Beginner Strength Training"
                />

                {fieldErrors.name && (
                  <p className={errorClass}>{fieldErrors.name}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className={inputClass}
                  rows={3}
                  placeholder="Describe this workout program..."
                />
              </div>

              <div>
                <label className={labelClass}>Fitness Goal *</label>

                <select
                  name="goal"
                  value={formData.goal}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="weight-loss">Weight Loss</option>
                  <option value="muscle-gain">Muscle Gain</option>
                  <option value="general-fitness">General Fitness</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Difficulty *</label>

                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Duration (Weeks) *</label>

                <input
                  type="number"
                  name="durationInWeeks"
                  value={formData.durationInWeeks}
                  onChange={handleChange}
                  min="1"
                  className={getInputClass(!!fieldErrors.durationInWeeks)}
                />

                {fieldErrors.durationInWeeks && (
                  <p className={errorClass}>
                    {fieldErrors.durationInWeeks}
                  </p>
                )}
              </div>

              {plan && (
                <div className="flex items-center gap-3 pt-7">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="h-4 w-4 accent-emerald-500"
                  />

                  <label
                    htmlFor="isActive"
                    className="text-sm text-slate-300"
                  >
                    Active Workout Plan
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Assign Members */}
          <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                  <Users size={20} className="text-emerald-400" />
                  Assign Members
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Select members who should receive this workout plan.
                </p>
              </div>

              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-400">
                {formData.assignedMembers.length} Selected
              </span>
            </div>

            <div className="relative mb-4">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search member by name or email..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto">
              {loadingMembers ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  Loading members...
                </p>
              ) : filteredMembers.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No members found.
                </p>
              ) : (
                filteredMembers.map((member) => {
                  const selected = formData.assignedMembers.includes(
                    member._id
                  );

                  return (
                    <label
                      key={member._id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                        selected
                          ? "border-emerald-500/50 bg-emerald-500/10"
                          : "border-slate-700 bg-slate-900 hover:border-slate-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleMember(member._id)}
                        className="h-4 w-4 accent-emerald-500"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {member.userId?.name || "Unnamed Member"}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                          {member.userId?.email || "No email available"}
                        </p>
                      </div>

                      {selected && (
                        <span className="text-xs font-medium text-emerald-400">
                          Selected
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Members will see this plan in their Member Portal.
            </p>
          </div>

          {/* Exercises */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Exercises
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Add exercises to your workout program.
                </p>
              </div>

              <button
                type="button"
                onClick={addExercise}
                className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/20"
              >
                <Plus size={18} />
                Add Exercise
              </button>
            </div>

            {fieldErrors.exercises && (
              <p className="mb-3 text-sm text-red-400">
                {fieldErrors.exercises}
              </p>
            )}

            <div className="space-y-4">
              {formData.exercises.map((exercise, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-700 bg-slate-800/50 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="font-medium text-white">
                      Exercise {index + 1}
                    </h4>

                    <button
                      type="button"
                      onClick={() => removeExercise(index)}
                      disabled={formData.exercises.length === 1}
                      title="Remove exercise"
                      className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="md:col-span-3">
                      <label className={labelClass}>Exercise Name *</label>

                      <input
                        type="text"
                        value={exercise.name}
                        onChange={(e) =>
                          handleExerciseChange(index, "name", e.target.value)
                        }
                        className={getInputClass(
                          !!fieldErrors[`exercise-${index}-name`]
                        )}
                        placeholder="e.g. Push Ups"
                      />

                      {fieldErrors[`exercise-${index}-name`] && (
                        <p className={errorClass}>
                          {fieldErrors[`exercise-${index}-name`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>Sets *</label>

                      <input
                        type="number"
                        value={exercise.sets}
                        onChange={(e) =>
                          handleExerciseChange(index, "sets", e.target.value)
                        }
                        className={getInputClass(
                          !!fieldErrors[`exercise-${index}-sets`]
                        )}
                        min="1"
                      />

                      {fieldErrors[`exercise-${index}-sets`] && (
                        <p className={errorClass}>
                          {fieldErrors[`exercise-${index}-sets`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>Reps *</label>

                      <input
                        type="number"
                        value={exercise.reps}
                        onChange={(e) =>
                          handleExerciseChange(index, "reps", e.target.value)
                        }
                        className={getInputClass(
                          !!fieldErrors[`exercise-${index}-reps`]
                        )}
                        min="1"
                      />

                      {fieldErrors[`exercise-${index}-reps`] && (
                        <p className={errorClass}>
                          {fieldErrors[`exercise-${index}-reps`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>Rest (Seconds)</label>

                      <input
                        type="number"
                        value={exercise.restInSeconds}
                        onChange={(e) =>
                          handleExerciseChange(
                            index,
                            "restInSeconds",
                            e.target.value
                          )
                        }
                        className={getInputClass(
                          !!fieldErrors[`exercise-${index}-rest`]
                        )}
                        min="0"
                      />

                      {fieldErrors[`exercise-${index}-rest`] && (
                        <p className={errorClass}>
                          {fieldErrors[`exercise-${index}-rest`]}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-3">
                      <label className={labelClass}>Notes</label>

                      <textarea
                        value={exercise.notes}
                        onChange={(e) =>
                          handleExerciseChange(index, "notes", e.target.value)
                        }
                        className={inputClass}
                        rows={2}
                        placeholder="Optional exercise instructions..."
                      />
                    </div>
                  </div>
                </div>
              ))}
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
              disabled={submitting}
              className="rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loadingMembers}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Dumbbell size={18} />

              {submitting
                ? plan
                  ? "Updating..."
                  : "Creating..."
                : plan
                  ? "Update Workout Plan"
                  : "Create Workout Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
