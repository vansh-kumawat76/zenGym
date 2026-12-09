
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X, Plus, Trash2, Loader2 } from "lucide-react";
import api  from "@/lib/axios";
import { toast } from "react-toastify";

export interface DietFood {
  name: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface DietMeal {
  name: string;
  time: string;
  foods: DietFood[];
}

export interface DietPlan {
  _id: string;
  name: string;
  description: string;
  goal: "weight-loss" | "muscle-gain" | "general-fitness";
  dietaryPreference: "vegetarian" | "non-vegetarian" | "vegan";
  durationInWeeks: number;
  dailyCalories: number;
  meals: DietMeal[];
  isActive: boolean;
  createdBy?: { name: string; email: string };
  createdAt?: string;
}

interface DietPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  plan?: DietPlan | null;
}

const emptyFood: DietFood = {
  name: "",
  quantity: "",
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
};

const emptyMeal: DietMeal = {
  name: "",
  time: "",
  foods: [{ ...emptyFood }],
};

export default function DietPlanModal({
  isOpen,
  onClose,
  onSuccess,
  plan,
}: DietPlanModalProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    goal: "general-fitness" as DietPlan["goal"],
    dietaryPreference: "vegetarian" as DietPlan["dietaryPreference"],
    durationInWeeks: 4,
    dailyCalories: 2000,
    meals: [{ ...emptyMeal, foods: [{ ...emptyFood }] }],
  });

  useEffect(() => {
    if (!isOpen) return;

    if (plan) {
      setForm({
        name: plan.name || "",
        description: plan.description || "",
        goal: plan.goal,
        dietaryPreference: plan.dietaryPreference,
        durationInWeeks: plan.durationInWeeks,
        dailyCalories: plan.dailyCalories,
        meals: plan.meals?.length
          ? plan.meals.map((meal) => ({
              name: meal.name,
              time: meal.time || "",
              foods: meal.foods?.length
                ? meal.foods.map((food) => ({ ...food }))
                : [{ ...emptyFood }],
            }))
          : [{ ...emptyMeal, foods: [{ ...emptyFood }] }],
      });
    } else {
      setForm({
        name: "",
        description: "",
        goal: "general-fitness",
        dietaryPreference: "vegetarian",
        durationInWeeks: 4,
        dailyCalories: 2000,
        meals: [{ ...emptyMeal, foods: [{ ...emptyFood }] }],
      });
    }
  }, [isOpen, plan]);

  if (!isOpen) return null;

  const updateMeal = (
    mealIndex: number,
    field: keyof DietMeal,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.map((meal, index) =>
        index === mealIndex ? { ...meal, [field]: value } : meal
      ),
    }));
  };

  const updateFood = (
    mealIndex: number,
    foodIndex: number,
    field: keyof DietFood,
    value: string | number
  ) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.map((meal, mIndex) =>
        mIndex === mealIndex
          ? {
              ...meal,
              foods: meal.foods.map((food, fIndex) =>
                fIndex === foodIndex
                  ? { ...food, [field]: value }
                  : food
              ),
            }
          : meal
      ),
    }));
  };

  const addMeal = () => {
    setForm((prev) => ({
      ...prev,
      meals: [...prev.meals, { ...emptyMeal, foods: [{ ...emptyFood }] }],
    }));
  };

  const removeMeal = (mealIndex: number) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.filter((_, index) => index !== mealIndex),
    }));
  };

  const addFood = (mealIndex: number) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.map((meal, index) =>
        index === mealIndex
          ? { ...meal, foods: [...meal.foods, { ...emptyFood }] }
          : meal
      ),
    }));
  };

  const removeFood = (mealIndex: number, foodIndex: number) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.map((meal, index) =>
        index === mealIndex
          ? {
              ...meal,
              foods: meal.foods.filter((_, i) => i !== foodIndex),
            }
          : meal
      ),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Diet plan name is required.");
      return;
    }

    if (!form.meals.length) {
      toast.error("Add at least one meal.");
      return;
    }

    for (const meal of form.meals) {
      if (!meal.name.trim() || !meal.foods.length) {
        toast.error("Each meal needs a name and at least one food.");
        return;
      }

      if (
        meal.foods.some(
          (food) => !food.name.trim() || !food.quantity.trim()
        )
      ) {
        toast.error("Every food needs a name and quantity.");
        return;
      }
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        meals: form.meals.map((meal) => ({
          ...meal,
          name: meal.name.trim(),
          foods: meal.foods.map((food) => ({
            ...food,
            name: food.name.trim(),
            quantity: food.quantity.trim(),
          })),
        })),
      };

      if (plan?._id) {
        await api.put(`/api/diet-plans/${plan._id}`, payload);
        toast.success("Diet plan updated successfully.");
      } else {
        await api.post("/api/diet-plans", payload);
        toast.success("Diet plan created successfully.");
      }

      onSuccess();
      onClose();
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error
          ? (
              error as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      toast.error(message || "Unable to save diet plan.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {plan ? "Edit Diet Plan" : "Create Diet Plan"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Configure plan details, meals and nutrition.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Plan Name *</label>
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Weight Loss Diet"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Goal *</label>
              <select
                className={inputClass}
                value={form.goal}
                onChange={(e) =>
                  setForm({
                    ...form,
                    goal: e.target.value as DietPlan["goal"],
                  })
                }
              >
                <option value="weight-loss">Weight Loss</option>
                <option value="muscle-gain">Muscle Gain</option>
                <option value="general-fitness">General Fitness</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Dietary Preference *</label>
              <select
                className={inputClass}
                value={form.dietaryPreference}
                onChange={(e) =>
                  setForm({
                    ...form,
                    dietaryPreference: e.target.value as DietPlan["dietaryPreference"],
                  })
                }
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="non-vegetarian">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Duration (Weeks) *</label>
              <input
                className={inputClass}
                type="number"
                min="1"
                value={form.durationInWeeks}
                onChange={(e) =>
                  setForm({
                    ...form,
                    durationInWeeks: Number(e.target.value),
                  })
                }
                required
              />
            </div>

            <div>
              <label className={labelClass}>Daily Calories *</label>
              <input
                className={inputClass}
                type="number"
                min="1"
                value={form.dailyCalories}
                onChange={(e) =>
                  setForm({
                    ...form,
                    dailyCalories: Number(e.target.value),
                  })
                }
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe this diet plan..."
              />
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Meals</h3>
            <button
              type="button"
              onClick={addMeal}
              className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-400 hover:bg-emerald-500/20"
            >
              <Plus size={16} /> Add Meal
            </button>
          </div>

          <div className="mt-4 space-y-5">
            {form.meals.map((meal, mealIndex) => (
              <div
                key={mealIndex}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-medium text-emerald-400">
                    Meal {mealIndex + 1}
                  </h4>

                  <button
                    type="button"
                    onClick={() => removeMeal(mealIndex)}
                    className="text-red-400 hover:text-red-300"
                    title="Remove meal"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Meal Name *</label>
                    <input
                      className={inputClass}
                      value={meal.name}
                      onChange={(e) =>
                        updateMeal(mealIndex, "name", e.target.value)
                      }
                      placeholder="Breakfast"
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Meal Time</label>
                    <input
                      className={inputClass}
                      type="time"
                      value={meal.time}
                      onChange={(e) =>
                        updateMeal(mealIndex, "time", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-300">
                    Food Items
                  </span>
                  <button
                    type="button"
                    onClick={() => addFood(mealIndex)}
                    className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300"
                  >
                    <Plus size={15} /> Add Food
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {meal.foods.map((food, foodIndex) => (
                    <div
                      key={foodIndex}
                      className="rounded-lg border border-slate-800 p-3"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-400">
                          Food {foodIndex + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFood(mealIndex, foodIndex)}
                          className="text-red-400 hover:text-red-300"
                          title="Remove food"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <label className={labelClass}>Food Name *</label>
                          <input
                            className={inputClass}
                            value={food.name}
                            onChange={(e) =>
                              updateFood(
                                mealIndex,
                                foodIndex,
                                "name",
                                e.target.value
                              )
                            }
                            placeholder="Oats"
                            required
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Quantity *</label>
                          <input
                            className={inputClass}
                            value={food.quantity}
                            onChange={(e) =>
                              updateFood(
                                mealIndex,
                                foodIndex,
                                "quantity",
                                e.target.value
                              )
                            }
                            placeholder="100g"
                            required
                          />
                        </div>

                        {(
                          ["calories", "protein", "carbs", "fats"] as const
                        ).map((field) => (
                          <div key={field}>
                            <label className={labelClass}>
                              {field.charAt(0).toUpperCase() + field.slice(1)}
                              {field === "calories" ? " (kcal)" : " (g)"}
                            </label>
                            <input
                              className={inputClass}
                              type="number"
                              min="0"
                              value={food[field]}
                              onChange={(e) =>
                                updateFood(
                                  mealIndex,
                                  foodIndex,
                                  field,
                                  Number(e.target.value)
                                )
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 flex justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading
                ? "Saving..."
                : plan
                  ? "Update Diet Plan"
                  : "Create Diet Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
