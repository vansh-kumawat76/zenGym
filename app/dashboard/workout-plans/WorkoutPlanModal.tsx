
"use client";

import { useEffect, useState } from "react";
import { X, Dumbbell, Plus, Trash2 } from "lucide-react";
import api from "@/lib/axios";
import { isAxiosError } from "axios";

type Exercise = {
  name: string;
  sets: number;
  reps: number;
  restInSeconds: number;
  notes: string;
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
};

export default function WorkoutPlanModal({
  plan = null,
  onClose,
  onSuccess,
}: WorkoutPlanModalProps) {
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Prefill form when editing
  useEffect(() => {
    if (plan) {
      setFormData({
        name: plan.name || "",
        description: plan.description || "",
        goal: plan.goal,
        difficulty: plan.difficulty,
        durationInWeeks: plan.durationInWeeks,
        exercises:
          plan.exercises?.length > 0
            ? plan.exercises.map((exercise) => ({
                name: exercise.name || "",
                sets: exercise.sets,
                reps: exercise.reps,
                restInSeconds: exercise.restInSeconds ?? 60,
                notes: exercise.notes || "",
              }))
            : [{ ...emptyExercise }],
        isActive: plan.isActive,
      });
    } else {
      setFormData({
        ...initialFormData,
        exercises: [{ ...emptyExercise }],
      });
    }
  }, [plan]);

  // Handle basic input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : type === "number"
            ? Number(value)
            : value,
    }));
  };

  // Handle exercise changes
  const handleExerciseChange = (
    index: number,
    field: keyof Exercise,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      exercises: prev.exercises.map((exercise, i) =>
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
    }));
  };

  // Add exercise
  const addExercise = () => {
    setFormData((prev) => ({
      ...prev,
      exercises: [...prev.exercises, { ...emptyExercise }],
    }));
  };

  // Remove exercise
  const removeExercise = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index),
    }));
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        ...formData,
        exercises: formData.exercises.map((exercise) => ({
          ...exercise,
          name: exercise.name.trim(),
          notes: exercise.notes.trim(),
        })),
      };

      if (
        payload.exercises.length === 0 ||
        payload.exercises.some(
          (exercise) =>
            !exercise.name ||
            exercise.sets < 1 ||
            exercise.reps < 1 ||
            exercise.restInSeconds < 0
        )
      ) {
        setError(
          "Please add at least one valid exercise with correct sets and reps."
        );
        return;
      }

      const response = plan
        ? await api.put(`/api/workout-plans/${plan._id}`, payload)
        : await api.post("/api/workout-plans", payload);

      if (response.data.success) {
        onSuccess();
        onClose();
      } else {
        setError(
          response.data.message ||
            "Unable to save workout plan. Please try again."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to save workout plan. Please try again."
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
                  ? "Update your workout program."
                  : "Create a new workout program for your gym."}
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

        <form onSubmit={handleSubmit} className="space-y-6">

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
                  className={inputClass}
                  placeholder="e.g. Beginner Strength Training"
                  required
                />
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
                  required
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
                  required
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Duration (Weeks) *
                </label>

                <input
                  type="number"
                  name="durationInWeeks"
                  value={formData.durationInWeeks}
                  onChange={handleChange}
                  min="1"
                  className={inputClass}
                  required
                />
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
                      <label className={labelClass}>
                        Exercise Name *
                      </label>

                      <input
                        type="text"
                        value={exercise.name}
                        onChange={(e) =>
                          handleExerciseChange(index, "name", e.target.value)
                        }
                        className={inputClass}
                        placeholder="e.g. Push Ups"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Sets *</label>

                      <input
                        type="number"
                        value={exercise.sets}
                        onChange={(e) =>
                          handleExerciseChange(index, "sets", e.target.value)
                        }
                        className={inputClass}
                        min="1"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Reps *</label>

                      <input
                        type="number"
                        value={exercise.reps}
                        onChange={(e) =>
                          handleExerciseChange(index, "reps", e.target.value)
                        }
                        className={inputClass}
                        min="1"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Rest (Seconds)
                      </label>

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
                        className={inputClass}
                        min="0"
                      />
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

          {/* Error */}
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
              disabled={submitting}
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
