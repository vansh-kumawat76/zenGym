
"use client";

import { useEffect, useState } from "react";
import {
  Apple,
  Flame,
  Target,
  CalendarDays,
  Clock,
  Utensils,
  Loader2,
  RefreshCw,
  Salad,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

interface DietFood {
  name: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface DietMeal {
  name: string;
  time?: string;
  foods: DietFood[];
}

interface DietPlan {
  _id: string;
  name: string;
  description?: string;
  goal: "weight-loss" | "muscle-gain" | "general-fitness";
  dietaryPreference: "vegetarian" | "non-vegetarian" | "vegan";
  durationInWeeks: number;
  dailyCalories: number;
  meals: DietMeal[];
  createdBy?: {
    name?: string;
    email?: string;
  };
}

const goalLabels: Record<DietPlan["goal"], string> = {
  "weight-loss": "Weight Loss",
  "muscle-gain": "Muscle Gain",
  "general-fitness": "General Fitness",
};

export default function MemberDietPlansPage() {
  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDietPlans = async () => {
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

      setError(message || "Unable to load your diet plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDietPlans();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <Loader2 className="animate-spin text-orange-500" size={24} />
          <span>Loading your diet plans...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-red-400">{error}</p>
        <button
          onClick={fetchDietPlans}
          className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-orange-500">
            YOUR NUTRITION
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            My Diet Plans
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Follow your personalized nutrition and meal schedule.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <Salad className="text-orange-500" size={21} />
          <span className="text-sm text-slate-300">
            {plans.length} Active Plan{plans.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/10">
            <Apple size={30} className="text-orange-500" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-white">
            No Diet Plans Assigned
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Your trainer has not assigned a diet plan yet. Once a plan is
            assigned, it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {plans.map((plan) => (
            <div
              key={plan._id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60"
            >
              <div className="border-b border-slate-800 p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-400">
                        {goalLabels[plan.goal] || plan.goal}
                      </span>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                        {plan.dietaryPreference.replace("-", " ")}
                      </span>
                    </div>

                    <h2 className="mt-3 text-xl font-bold text-white">
                      {plan.name}
                    </h2>

                    {plan.description && (
                      <p className="mt-2 text-sm text-slate-400">
                        {plan.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 rounded-lg bg-orange-500/10 px-4 py-3">
                    <Flame className="text-orange-500" size={22} />
                    <div>
                      <p className="text-lg font-bold text-white">
                        {plan.dailyCalories}
                      </p>
                      <p className="text-xs text-slate-400">Kcal / Day</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-lg bg-slate-800/70 p-3">
                    <CalendarDays className="text-orange-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Duration</p>
                      <p className="text-sm font-semibold text-white">
                        {plan.durationInWeeks} Weeks
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg bg-slate-800/70 p-3">
                    <Target className="text-orange-400" size={20} />
                    <div>
                      <p className="text-xs text-slate-400">Goal</p>
                      <p className="text-sm font-semibold text-white">
                        {goalLabels[plan.goal] || plan.goal}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                  <Utensils className="text-orange-500" size={20} />
                  Daily Meal Schedule
                </h3>

                {!plan.meals?.length ? (
                  <p className="text-sm text-slate-400">
                    No meals added to this plan.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {plan.meals.map((meal, mealIndex) => (
                      <div
                        key={`${plan._id}-${mealIndex}`}
                        className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                      >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold text-orange-400">
                            {meal.name}
                          </h4>

                          {meal.time && (
                            <span className="flex items-center gap-1.5 text-xs text-slate-400">
                              <Clock size={14} />
                              {meal.time}
                            </span>
                          )}
                        </div>

                        {meal.foods?.length ? (
                          <div className="space-y-3">
                            {meal.foods.map((food, foodIndex) => (
                              <div
                                key={`${mealIndex}-${foodIndex}`}
                                className="rounded-lg border border-slate-800 p-3"
                              >
                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                  <div>
                                    <p className="font-medium text-white">
                                      {food.name}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                      Quantity: {food.quantity}
                                    </p>
                                  </div>

                                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
                                    <div>
                                      <p className="text-slate-500">
                                        Calories
                                      </p>
                                      <p className="mt-1 font-semibold text-white">
                                        {food.calories} kcal
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-slate-500">Protein</p>
                                      <p className="mt-1 font-semibold text-white">
                                        {food.protein}g
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-slate-500">Carbs</p>
                                      <p className="mt-1 font-semibold text-white">
                                        {food.carbs}g
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-slate-500">Fats</p>
                                      <p className="mt-1 font-semibold text-white">
                                        {food.fats}g
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No food items in this meal.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {plan.createdBy?.name && (
                  <p className="mt-5 text-xs text-slate-500">
                    Created by: {plan.createdBy.name}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
