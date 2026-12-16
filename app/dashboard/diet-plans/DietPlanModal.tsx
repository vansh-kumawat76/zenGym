
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X, Plus, Trash2, Loader2 } from "lucide-react";
import api from "@/lib/axios";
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
  assignedMembers?: Array<string | { _id: string }>;
}

interface DietPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  plan?: DietPlan | null;
}

interface MemberOption {
  _id: string;
  userId?: {
    name?: string;
    email?: string;
  } | null;
}

interface DietPlanForm {
  name: string;
  description: string;
  goal: DietPlan["goal"];
  dietaryPreference: DietPlan["dietaryPreference"];
  durationInWeeks: number;
  dailyCalories: number;
  meals: DietMeal[];
}

type FormErrors = Record<string, string>;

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

const initialForm: DietPlanForm = {
  name: "",
  description: "",
  goal: "general-fitness",
  dietaryPreference: "vegetarian",
  durationInWeeks: 4,
  dailyCalories: 2000,
  meals: [{ ...emptyMeal, foods: [{ ...emptyFood }] }],
};

const validateField = (field: string, value: unknown): string => {
  if (field === "name") {
    if (typeof value !== "string" || !value.trim()) {
      return "Plan name is required.";
    }
    if (value.trim().length < 2) {
      return "Plan name must be at least 2 characters.";
    }
  }

  if (field === "durationInWeeks") {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) {
      return "Duration must be at least 1 whole week.";
    }
  }

  if (field === "dailyCalories") {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) {
      return "Daily calories must be a positive whole number.";
    }
  }

  if (field.endsWith(".name")) {
    if (typeof value !== "string" || !value.trim()) {
      return field.includes(".foods.")
        ? "Food name is required."
        : "Meal name is required.";
    }
  }

  if (field.endsWith(".quantity")) {
    if (typeof value !== "string" || !value.trim()) {
      return "Food quantity is required.";
    }
  }

  return "";
};

const validateForm = (form: DietPlanForm): FormErrors => {
  const errors: FormErrors = {};

  const nameError = validateField("name", form.name);
  const durationError = validateField(
    "durationInWeeks",
    form.durationInWeeks
  );
  const caloriesError = validateField(
    "dailyCalories",
    form.dailyCalories
  );

  if (nameError) errors.name = nameError;
  if (durationError) errors.durationInWeeks = durationError;
  if (caloriesError) errors.dailyCalories = caloriesError;

  if (!form.meals.length) {
    errors.meals = "Add at least one meal.";
  }

  form.meals.forEach((meal, mealIndex) => {
    const mealNameKey = `meals.${mealIndex}.name`;
    const mealNameError = validateField(mealNameKey, meal.name);

    if (mealNameError) errors[mealNameKey] = mealNameError;

    if (!meal.foods.length) {
      errors[`meals.${mealIndex}.foods`] =
        "Add at least one food item.";
    }

    meal.foods.forEach((food, foodIndex) => {
      const foodNameKey = `meals.${mealIndex}.foods.${foodIndex}.name`;
      const quantityKey = `meals.${mealIndex}.foods.${foodIndex}.quantity`;

      const foodNameError = validateField(foodNameKey, food.name);
      const quantityError = validateField(quantityKey, food.quantity);

      if (foodNameError) errors[foodNameKey] = foodNameError;
      if (quantityError) errors[quantityKey] = quantityError;
    });
  });

  return errors;
};

export default function DietPlanModal({
  isOpen,
  onClose,
  onSuccess,
  plan,
}: DietPlanModalProps) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [form, setForm] = useState<DietPlanForm>(initialForm);

  const [members, setMembers] = useState<MemberOption[]>([]);
  const [assignedMembers, setAssignedMembers] = useState<string[]>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [membersLoading, setMembersLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setMembersLoading(true);

    api
      .get("/api/members")
      .then((response) => {
        setMembers(response.data.data || []);
      })
      .catch(() => {
        toast.error("Unable to load members.");
        setMembers([]);
      })
      .finally(() => {
        setMembersLoading(false);
      });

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

      setAssignedMembers(
        (plan.assignedMembers || []).map((member) =>
          typeof member === "string" ? member : member._id
        )
      );
    } else {
      setForm({
        ...initialForm,
        meals: [{ ...emptyMeal, foods: [{ ...emptyFood }] }],
      });
      setAssignedMembers([]);
    }

    setMemberSearch("");
    setErrors({});
  }, [isOpen, plan]);

  if (!isOpen) return null;

  const getInputClass = (field: string) =>
    `w-full rounded-lg border ${
      errors[field] ? "border-red-500" : "border-slate-700"
    } bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500`;

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

  const renderError = (field: string) =>
    errors[field] ? (
      <p className="mt-1 text-xs text-red-400">{errors[field]}</p>
    ) : null;

  const updateBasicField = (
    field: keyof DietPlanForm,
    value: string | number
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, value),
      }));
    }
  };

  const handleMealChange = (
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

    const errorKey = `meals.${mealIndex}.${field}`;

    if (errors[errorKey]) {
      setErrors((prev) => ({
        ...prev,
        [errorKey]: validateField(errorKey, value),
      }));
    }
  };

  const handleFoodChange = (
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

    const errorKey = `meals.${mealIndex}.foods.${foodIndex}.${field}`;

    if (errors[errorKey]) {
      setErrors((prev) => ({
        ...prev,
        [errorKey]: validateField(errorKey, value),
      }));
    }
  };

  const handleBlur = (field: string, value: unknown) => {
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, value),
    }));
  };

  const addMeal = () => {
    setForm((prev) => ({
      ...prev,
      meals: [...prev.meals, { ...emptyMeal, foods: [{ ...emptyFood }] }],
    }));
    setErrors({});
  };

  const removeMeal = (mealIndex: number) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.filter((_, index) => index !== mealIndex),
    }));
    setErrors({});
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
    setErrors({});
  };

  const removeFood = (mealIndex: number, foodIndex: number) => {
    setForm((prev) => ({
      ...prev,
      meals: prev.meals.map((meal, index) =>
        index === mealIndex
          ? {
              ...meal,
              foods: meal.foods.filter((_, index) => index !== foodIndex),
            }
          : meal
      ),
    }));
    setErrors({});
  };

  const toggleMember = (memberId: string, checked: boolean) => {
    setAssignedMembers((prev) =>
      checked
        ? prev.includes(memberId)
          ? prev
          : [...prev, memberId]
        : prev.filter((id) => id !== memberId)
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateForm(form);
    setErrors(validationErrors);

    if (Object.values(validationErrors).some(Boolean)) {
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        assignedMembers,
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

      setErrors({});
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

  const filteredMembers = members.filter((member) => {
    const search = memberSearch.toLowerCase().trim();

    return (
      !search ||
      member.userId?.name?.toLowerCase().includes(search) ||
      member.userId?.email?.toLowerCase().includes(search)
    );
  });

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

        <form
          onSubmit={handleSubmit}
          noValidate
          className="overflow-y-auto px-6 py-5"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Plan Name *</label>
              <input
                className={getInputClass("name")}
                value={form.name}
                onChange={(e) => updateBasicField("name", e.target.value)}
                onBlur={() => handleBlur("name", form.name)}
                placeholder="e.g. Weight Loss Diet"
              />
              {renderError("name")}
            </div>

            <div>
              <label className={labelClass}>Goal *</label>
              <select
                className={getInputClass("goal")}
                value={form.goal}
                onChange={(e) => updateBasicField("goal", e.target.value)}
              >
                <option value="weight-loss">Weight Loss</option>
                <option value="muscle-gain">Muscle Gain</option>
                <option value="general-fitness">General Fitness</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Dietary Preference *</label>
              <select
                className={getInputClass("dietaryPreference")}
                value={form.dietaryPreference}
                onChange={(e) =>
                  updateBasicField("dietaryPreference", e.target.value)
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
                className={getInputClass("durationInWeeks")}
                type="number"
                min="1"
                value={form.durationInWeeks}
                onChange={(e) =>
                  updateBasicField("durationInWeeks", Number(e.target.value))
                }
                onBlur={() =>
                  handleBlur("durationInWeeks", form.durationInWeeks)
                }
              />
              {renderError("durationInWeeks")}
            </div>

            <div>
              <label className={labelClass}>Daily Calories *</label>
              <input
                className={getInputClass("dailyCalories")}
                type="number"
                min="1"
                value={form.dailyCalories}
                onChange={(e) =>
                  updateBasicField("dailyCalories", Number(e.target.value))
                }
                onBlur={() =>
                  handleBlur("dailyCalories", form.dailyCalories)
                }
              />
              {renderError("dailyCalories")}
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                className={getInputClass("description")}
                rows={3}
                value={form.description}
                onChange={(e) =>
                  updateBasicField("description", e.target.value)
                }
                placeholder="Describe this diet plan..."
              />
            </div>
          </div>

          {/* Assign Members */}
          <div className="mt-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white">
                Assign Members
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Select members who should receive this diet plan.
              </p>
            </div>

            <input
              type="text"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="Search members by name or email..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />

            <div className="mt-3 max-h-52 space-y-2 overflow-y-auto">
              {membersLoading ? (
                <div className="flex items-center justify-center gap-2 py-5 text-sm text-slate-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading members...
                </div>
              ) : filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <label
                    key={member._id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-800 p-3 hover:bg-slate-800"
                  >
                    <input
                      type="checkbox"
                      checked={assignedMembers.includes(member._id)}
                      onChange={(e) =>
                        toggleMember(member._id, e.target.checked)
                      }
                      className="h-4 w-4 accent-emerald-500"
                    />

                    <div>
                      <p className="text-sm font-medium text-white">
                        {member.userId?.name || "Unknown Member"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {member.userId?.email || ""}
                      </p>
                    </div>
                  </label>
                ))
              ) : (
                <p className="py-4 text-center text-sm text-slate-400">
                  {members.length === 0
                    ? "No members available."
                    : "No matching members found."}
                </p>
              )}
            </div>

            <p className="mt-3 text-xs text-emerald-400">
              {assignedMembers.length} member(s) selected
            </p>
          </div>

          {/* Meals */}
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

          {renderError("meals")}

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
                      className={getInputClass(`meals.${mealIndex}.name`)}
                      value={meal.name}
                      onChange={(e) =>
                        handleMealChange(mealIndex, "name", e.target.value)
                      }
                      onBlur={() =>
                        handleBlur(`meals.${mealIndex}.name`, meal.name)
                      }
                      placeholder="Breakfast"
                    />
                    {renderError(`meals.${mealIndex}.name`)}
                  </div>

                  <div>
                    <label className={labelClass}>Meal Time</label>
                    <input
                      className={getInputClass(`meals.${mealIndex}.time`)}
                      type="time"
                      value={meal.time}
                      onChange={(e) =>
                        handleMealChange(mealIndex, "time", e.target.value)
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

                {renderError(`meals.${mealIndex}.foods`)}

                <div className="mt-3 space-y-3">
                  {meal.foods.map((food, foodIndex) => {
                    const foodNameKey =
                      `meals.${mealIndex}.foods.${foodIndex}.name`;
                    const quantityKey =
                      `meals.${mealIndex}.foods.${foodIndex}.quantity`;

                    return (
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
                              className={getInputClass(foodNameKey)}
                              value={food.name}
                              onChange={(e) =>
                                handleFoodChange(
                                  mealIndex,
                                  foodIndex,
                                  "name",
                                  e.target.value
                                )
                              }
                              onBlur={() =>
                                handleBlur(foodNameKey, food.name)
                              }
                              placeholder="Oats"
                            />
                            {renderError(foodNameKey)}
                          </div>

                          <div>
                            <label className={labelClass}>Quantity *</label>
                            <input
                              className={getInputClass(quantityKey)}
                              value={food.quantity}
                              onChange={(e) =>
                                handleFoodChange(
                                  mealIndex,
                                  foodIndex,
                                  "quantity",
                                  e.target.value
                                )
                              }
                              onBlur={() =>
                                handleBlur(quantityKey, food.quantity)
                              }
                              placeholder="100g"
                            />
                            {renderError(quantityKey)}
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
                                className={getInputClass(
                                  `meals.${mealIndex}.foods.${foodIndex}.${field}`
                                )}
                                type="number"
                                min="0"
                                value={food[field]}
                                onChange={(e) =>
                                  handleFoodChange(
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
                    );
                  })}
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
