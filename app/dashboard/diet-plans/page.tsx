
"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Utensils, Flame, CalendarDays, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import  api  from "@/lib/axios";
import DietPlanModal, { type DietPlan } from "./DietPlanModal";
import ActionButtons from "@/components/common/ActionButtons";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ViewModal from "@/components/common/ViewModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";

export default function DietPlansPage() {
  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<DietPlan | null>(null);
  const [viewPlan, setViewPlan] = useState<DietPlan | null>(null);
  const [deletePlan, setDeletePlan] = useState<DietPlan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/diet-plans");
      setPlans(response.data.data || []);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(message || "Unable to load diet plans.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const openCreateModal = () => {
    setSelectedPlan(null);
    setModalOpen(true);
  };

  const openEditModal = (plan: DietPlan) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deletePlan) return;

    try {
      setDeleting(true);
      await api.delete(`/api/diet-plans/${deletePlan._id}`);
      toast.success("Diet plan deleted successfully.");
      setDeletePlan(null);
      await fetchPlans();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      toast.error(message || "Unable to delete diet plan.");
    } finally {
      setDeleting(false);
    }
  };

  const formatGoal = (goal: string) =>
    goal
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const formatPreference = (preference: string) =>
    preference
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const totalMeals = plans.reduce(
    (total, plan) => total + (plan.meals?.length || 0),
    0
  );

  const activePlans = plans.filter((plan) => plan.isActive).length;

  if (loading && plans.length === 0) {
    return <Loading />;
  }

  if (error && plans.length === 0) {
    return (
      <div className="p-6">
        <ErrorMessage message={error} />
        <button
          onClick={fetchPlans}
          className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950"
        >
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Diet Plans
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Create and manage nutrition plans for your gym members.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          <Plus size={18} />
          Create Diet Plan
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Total Plans</span>
            <Utensils className="text-emerald-400" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{plans.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Active Plans</span>
            <Flame className="text-emerald-400" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{activePlans}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Total Meals</span>
            <CalendarDays className="text-emerald-400" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{totalMeals}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Average Calories</span>
            <Flame className="text-emerald-400" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {plans.length
              ? Math.round(
                  plans.reduce((sum, plan) => sum + plan.dailyCalories, 0) /
                    plans.length
                ).toLocaleString()
              : 0}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="font-semibold text-white">All Diet Plans</h2>
            <p className="mt-1 text-xs text-slate-400">
              {plans.length} plan{plans.length !== 1 ? "s" : ""} available
            </p>
          </div>

          <button
            onClick={fetchPlans}
            disabled={loading}
            title="Refresh"
            className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>

        {plans.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Utensils className="mx-auto text-slate-600" size={42} />
            <h3 className="mt-4 text-lg font-semibold text-white">
              No Diet Plans Yet
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Create your first diet plan to get started.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Plus size={17} /> Create Diet Plan
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-950/70 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Plan Name</th>
                  <th className="px-5 py-4">Goal</th>
                  <th className="px-5 py-4">Preference</th>
                  <th className="px-5 py-4">Duration</th>
                  <th className="px-5 py-4">Calories</th>
                  <th className="px-5 py-4">Meals</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {plans.map((plan) => (
                  <tr
                    key={plan._id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{plan.name}</p>
                      <p className="mt-1 max-w-[220px] truncate text-xs text-slate-500">
                        {plan.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {formatGoal(plan.goal)}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {formatPreference(plan.dietaryPreference)}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {plan.durationInWeeks} weeks
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {plan.dailyCalories.toLocaleString()} kcal
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {plan.meals?.length || 0}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          plan.isActive
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-slate-700 text-slate-400"
                        }`}
                      >
                        {plan.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <ActionButtons
                        onView={() => setViewPlan(plan)}
                        onEdit={() => openEditModal(plan)}
                        onDelete={() => setDeletePlan(plan)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DietPlanModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchPlans}
        plan={selectedPlan}
      />

      <ViewModal
        isOpen={!!viewPlan}
        title="Diet Plan Details"
        onClose={() => setViewPlan(null)}
        data={
          viewPlan
            ? [
                { label: "Name", value: viewPlan.name },
                { label: "Description", value: viewPlan.description || "N/A" },
                { label: "Goal", value: formatGoal(viewPlan.goal) },
                {
                  label: "Preference",
                  value: formatPreference(viewPlan.dietaryPreference),
                },
                {
                  label: "Duration",
                  value: `${viewPlan.durationInWeeks} weeks`,
                },
                {
                  label: "Daily Calories",
                  value: `${viewPlan.dailyCalories} kcal`,
                },
                {
                  label: "Status",
                  value: viewPlan.isActive ? "Active" : "Inactive",
                },
                {
                  label: "Created By",
                  value: viewPlan.createdBy?.name || "N/A",
                },
                {
                  label: "Created At",
                  value: viewPlan.createdAt
                    ? new Date(viewPlan.createdAt).toLocaleDateString()
                    : "N/A",
                },
                {
                  label: "Meals",
                  value:
                    viewPlan.meals
                      ?.map(
                        (meal) =>
                          `${meal.name}${meal.time ? ` (${meal.time})` : ""}: ${meal.foods
                            .map(
                              (food) =>
                                `${food.name} - ${food.quantity} (${food.calories} kcal)`
                            )
                            .join(", ")}`
                      )
                      .join("\n") || "No meals",
                },
              ]
            : []
        }
      />

      <DeleteConfirmation
        isOpen={!!deletePlan}
        title="Delete Diet Plan"
        message="Are you sure you want to delete this diet plan? This action cannot be undone."
        itemName={deletePlan?.name || ""}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeletePlan(null)}
      />
    </div>
  );
}
