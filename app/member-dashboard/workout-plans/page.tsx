
"use client";

import { useEffect, useState } from "react";
import {
  Dumbbell,
  Clock,
  Target,
  BarChart3,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import api from "@/lib/axios";
import { isAxiosError } from "axios";

type Exercise = {
  name: string;
  sets: number;
  reps: number;
  restInSeconds?: number;
  notes?: string;
};

type WorkoutPlan = {
  _id: string;
  name: string;
  description?: string;
  goal: string;
  difficulty: string;
  durationInWeeks: number;
  exercises: Exercise[];
  isActive: boolean;
};

export default function WorkoutPlansPage() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  const fetchWorkoutPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/workout-plans");

      setPlans(response.data.data || []);
    } catch (err) {
      setError(
        isAxiosError(err)
          ? err.response?.data?.message || "Unable to load workout plans."
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkoutPlans();
  }, []);

  const togglePlan = (id: string) => {
    setExpandedPlan((previous) => (previous === id ? null : id));
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-9 w-9 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
          Training Program
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          My Workout Plans
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Follow your assigned workout plans and stay consistent with your
          fitness goals.
        </p>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-3 text-sm text-red-600">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
          <button
            onClick={fetchWorkoutPlans}
            className="flex items-center gap-2 text-sm font-semibold text-red-600"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      {!error && plans.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
            <Dumbbell className="h-8 w-8 text-orange-500" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Workout Plans Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Your trainer has not assigned a workout plan yet. Your assigned
            workouts will appear here.
          </p>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        {plans.map((plan) => {
          const isExpanded = expandedPlan === plan._id;

          return (
            <div
              key={plan._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50">
                      <Dumbbell className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {plan.name}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {plan.exercises?.length || 0} Exercises
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Active
                  </span>
                </div>

                {plan.description && (
                  <p className="mt-4 text-sm leading-6 text-slate-500">
                    {plan.description}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <Target className="h-5 w-5 text-orange-500" />
                    <p className="mt-2 text-xs text-slate-400">Goal</p>
                    <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                      {plan.goal}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <BarChart3 className="h-5 w-5 text-orange-500" />
                    <p className="mt-2 text-xs text-slate-400">Difficulty</p>
                    <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                      {plan.difficulty}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <Clock className="h-5 w-5 text-orange-500" />
                    <p className="mt-2 text-xs text-slate-400">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {plan.durationInWeeks} Weeks
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => togglePlan(plan._id)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  {isExpanded ? "Hide Exercises" : "View Exercises"}
                  {isExpanded ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {isExpanded && (
                  <div className="mt-5 space-y-3">
                    <h3 className="font-bold text-slate-900">
                      Exercise Details
                    </h3>

                    {plan.exercises?.length ? (
                      plan.exercises.map((exercise, index) => (
                        <div
                          key={`${plan._id}-${index}`}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-sm font-bold text-orange-600">
                              {index + 1}
                            </span>
                            <h4 className="font-semibold text-slate-900">
                              {exercise.name}
                            </h4>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
                              {exercise.sets} Sets
                            </span>
                            <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
                              {exercise.reps} Reps
                            </span>
                            {exercise.restInSeconds !== undefined && (
                              <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
                                {exercise.restInSeconds}s Rest
                              </span>
                            )}
                          </div>

                          {exercise.notes && (
                            <p className="mt-3 text-sm text-slate-500">
                              {exercise.notes}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No exercises added to this plan.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
