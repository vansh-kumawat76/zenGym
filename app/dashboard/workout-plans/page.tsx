
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Dumbbell,
  Plus,
  Search,
  CalendarDays,
  Target,
  Activity,
} from "lucide-react";
import { isAxiosError } from "axios";

import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ActionButtons from "@/components/common/ActionButtons";
import ViewModal from "@/components/common/ViewModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
import WorkoutPlanModal, { WorkoutPlan } from "./WorkoutPlanModal";

export default function WorkoutPlansPage() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | null>(null);
  const [viewingPlan, setViewingPlan] = useState<WorkoutPlan | null>(null);
  const [planToDelete, setPlanToDelete] = useState<WorkoutPlan | null>(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch workout plans
  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/workout-plans");

      setPlans(response.data.data || []);
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "We couldn't load workout plans. Please try again."
        );
      } else {
        setError("Something went wrong while loading workout plans.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete workout plan
  const handleDeletePlan = async () => {
    if (!planToDelete) return;

    try {
      setDeleteLoading(true);

      await api.delete(`/api/workout-plans/${planToDelete._id}`);

      setPlanToDelete(null);
      await fetchPlans();
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "We couldn't delete this workout plan. Please try again."
        );
      } else {
        setError("Something went wrong while deleting the workout plan.");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  // Format date
  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search workout plans
  const filteredPlans = plans.filter((plan) => {
    const searchValue = search.toLowerCase().trim();

    return (
      plan.name?.toLowerCase().includes(searchValue) ||
      plan.goal?.toLowerCase().includes(searchValue) ||
      plan.difficulty?.toLowerCase().includes(searchValue) ||
      plan.description?.toLowerCase().includes(searchValue)
    );
  });

  const formatGoal = (goal: string) =>
    goal
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const formatDifficulty = (difficulty: string) =>
    difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

  return (
    <div className="min-h-screen p-8 text-white">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Workout Plans</h1>

          <p className="mt-2 text-slate-400">
            Create and manage your gym workout programs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedPlan(null);
            setShowAddModal(true);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 font-medium transition-colors hover:bg-emerald-600"
        >
          <Plus size={20} />
          Create Workout Plan
        </button>
      </div>

      {/* Stats */}
      {!loading && !error && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Total Plans</p>
              <Dumbbell className="text-emerald-400" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold">{plans.length}</h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Active Plans</p>
              <Activity className="text-emerald-400" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold">
              {plans.filter((plan) => plan.isActive).length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Total Exercises</p>
              <Target className="text-blue-400" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold">
              {plans.reduce(
                (total, plan) => total + (plan.exercises?.length || 0),
                0
              )}
            </h2>
          </div>
        </div>
      )}

      {/* Workout Plans Container */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        {/* Search Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">
            All Workout Plans ({plans.length})
          </h2>

          <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workout plans..."
              className="w-full bg-transparent text-white outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchPlans} />
        ) : plans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-slate-800">
              <Dumbbell size={32} className="text-slate-400" />
            </div>

            <h3 className="text-lg font-semibold">No Workout Plans Yet</h3>

            <p className="mt-2 max-w-md text-sm text-slate-400">
              Create your first workout plan to organize exercises and fitness
              programs.
            </p>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium transition hover:bg-emerald-600"
            >
              <Plus size={18} />
              Create First Plan
            </button>
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search size={40} className="mb-4 text-slate-500" />

            <h3 className="text-lg font-semibold">No Matching Plans</h3>

            <p className="mt-2 text-sm text-slate-400">
              Try searching with a different plan name, goal or difficulty.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 text-sm text-slate-400">
                  <th className="px-3 py-4">Workout Plan</th>
                  <th className="px-3 py-4">Goal</th>
                  <th className="px-3 py-4">Difficulty</th>
                  <th className="px-3 py-4">Duration</th>
                  <th className="px-3 py-4">Exercises</th>
                  <th className="px-3 py-4">Status</th>
                  <th className="px-3 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPlans.map((plan) => (
                  <tr
                    key={plan._id}
                    className="border-b border-slate-800 transition-colors hover:bg-slate-800/50"
                  >
                    <td className="px-3 py-4">
                      <p className="font-medium">{plan.name}</p>

                      <p className="mt-1 max-w-xs truncate text-sm text-slate-400">
                        {plan.description || "No description"}
                      </p>
                    </td>

                    <td className="px-3 py-4 text-slate-300">
                      {formatGoal(plan.goal)}
                    </td>

                    <td className="px-3 py-4">
                      <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                        {formatDifficulty(plan.difficulty)}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-slate-300">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-slate-500" />
                        {plan.durationInWeeks} Weeks
                      </span>
                    </td>

                    <td className="px-3 py-4 text-slate-300">
                      {plan.exercises?.length || 0}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          plan.isActive
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {plan.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex justify-end">
                        <ActionButtons
                          onView={() => setViewingPlan(plan)}
                          onEdit={() => setSelectedPlan(plan)}
                          onDelete={() => setPlanToDelete(plan)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Workout Plan Modal */}
      {showAddModal && (
        <WorkoutPlanModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchPlans}
        />
      )}

      {/* Edit Workout Plan Modal */}
      {selectedPlan && (
        <WorkoutPlanModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          onSuccess={fetchPlans}
        />
      )}

      {/* View Workout Plan */}
      {viewingPlan && (
        <ViewModal
          isOpen={!!viewingPlan}
          title="Workout Plan Details"
          onClose={() => setViewingPlan(null)}
          data={[
            { label: "Plan Name", value: viewingPlan.name },
            {
              label: "Description",
              value: viewingPlan.description || "N/A",
            },
            { label: "Goal", value: formatGoal(viewingPlan.goal) },
            {
              label: "Difficulty",
              value: formatDifficulty(viewingPlan.difficulty),
            },
            {
              label: "Duration",
              value: `${viewingPlan.durationInWeeks} Weeks`,
            },
            {
              label: "Status",
              value: viewingPlan.isActive ? "Active" : "Inactive",
            },
            {
              label: "Created By",
              value: viewingPlan.createdBy?.name || "N/A",
            },
            {
              label: "Created At",
              value: formatDate(viewingPlan.createdAt),
            },
            {
              label: "Exercises",
              value:
                viewingPlan.exercises
                  ?.map(
                    (exercise, index) =>
                      `${index + 1}. ${exercise.name} — ${exercise.sets} Sets × ${exercise.reps} Reps (Rest: ${exercise.restInSeconds} sec)${exercise.notes ? ` | ${exercise.notes}` : ""}`
                  )
                  .join("\n") || "No exercises",
            },
          ]}
        />
      )}

      {/* Delete Confirmation */}
      {planToDelete && (
        <DeleteConfirmation
          isOpen={!!planToDelete}
          title="Delete Workout Plan"
          message="Are you sure you want to delete this workout plan? This action cannot be undone."
          itemName={planToDelete.name}
          loading={deleteLoading}
          onConfirm={handleDeletePlan}
          onClose={() => setPlanToDelete(null)}
        />
      )}
    </div>
  );
}
