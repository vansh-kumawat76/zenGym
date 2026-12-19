
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Plus,
  Search,
  RefreshCw,
} from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

import api from "@/lib/axios";
import ActionButtons from "@/components/common/ActionButtons";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
import ViewModal from "@/components/common/ViewModal";
import AddMembershipModal from "./AddMembershipModal";

type MembershipPlan = {
  _id: string;
  name: string;
  durationInDays: number;
  price: number;
  description?: string;
  features: string[];
  isActive: boolean;
  createdAt?: string;
};

type StatusFilter = "all" | "active" | "inactive";

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
};

export default function MembershipsPage() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalRecords: 0,
    limit: 10,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPlan, setSelectedPlan] =
    useState<MembershipPlan | null>(null);
  const [viewingPlan, setViewingPlan] =
    useState<MembershipPlan | null>(null);
  const [planToDelete, setPlanToDelete] =
    useState<MembershipPlan | null>(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/memberships", {
        params: {
          page: currentPage,
          limit: 10,
          search: search.trim(),
        },
      });

      setPlans(response.data.data || []);

      setPagination(
        response.data.pagination || {
          currentPage: 1,
          totalPages: 0,
          totalRecords: 0,
          limit: 10,
        }
      );
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to fetch membership plans."
        );
      } else {
        setError("Something went wrong while fetching plans.");
      }
    } finally {
      setLoading(false);
    }
  }, [currentPage, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPlans();
    }, 400);

    return () => clearTimeout(timer);
  }, [fetchPlans]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: StatusFilter) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleDeletePlan = async () => {
    if (!planToDelete) return;

    try {
      setDeleteLoading(true);

      await api.delete(`/api/memberships/${planToDelete._id}`);

      toast.success("Membership plan deleted successfully.");
      setPlanToDelete(null);

      if (plans.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchPlans();
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to delete membership plan."
        );
      } else {
        toast.error("Something went wrong while deleting the plan.");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredPlans = plans.filter((plan) => {
    return (
      statusFilter === "all" ||
      (statusFilter === "active" && plan.isActive) ||
      (statusFilter === "inactive" && !plan.isActive)
    );
  });

  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen p-4 text-white sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Memberships
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage your gym membership plans.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedPlan(null);
            setShowAddModal(true);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-600"
        >
          <Plus size={20} />
          Add Plan
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Plans</p>
          <h2 className="mt-2 text-2xl font-bold">
            {pagination.totalRecords}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Active Plans</p>
          <h2 className="mt-2 text-2xl font-bold text-emerald-400">
            {plans.filter((plan) => plan.isActive).length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Inactive Plans</p>
          <h2 className="mt-2 text-2xl font-bold text-red-400">
            {plans.filter((plan) => !plan.isActive).length}
          </h2>
        </div>
      </div>

      {/* Plans Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-semibold">All Plans</h2>
            <p className="mt-1 text-sm text-slate-400">
              Showing {filteredPlans.length} of {pagination.totalRecords} plans
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2">
              <Search size={18} className="text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search plans..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500 sm:w-44"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) =>
                handleStatusFilter(e.target.value as StatusFilter)
              }
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white outline-none focus:border-emerald-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={fetchPlans}
              title="Refresh plans"
              disabled={loading}
              className="flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 transition hover:text-emerald-400 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            <span>{error}</span>

            <button
              onClick={() => setError("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            Loading membership plans...
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <CreditCard
              size={45}
              className="mb-4 text-slate-600"
            />

            <h3 className="text-lg font-semibold">
              {search || statusFilter !== "all"
                ? "No Plans Found"
                : "No Membership Plans"}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {search || statusFilter !== "all"
                ? "Try changing your search or status filter."
                : "Add your first membership plan to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-slate-800 bg-slate-800/50">
                <tr className="text-sm text-slate-400">
                  <th className="px-5 py-4 font-medium">Plan Name</th>
                  <th className="px-5 py-4 font-medium">Duration</th>
                  <th className="px-5 py-4 font-medium">Price</th>
                  <th className="px-5 py-4 font-medium">Features</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                  <th className="px-5 py-4 text-center font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredPlans.map((plan) => (
                  <tr
                    key={plan._id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">
                        {plan.name}
                      </p>

                      <p className="mt-1 max-w-[180px] truncate text-xs text-slate-500">
                        {plan.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {plan.durationInDays} Days
                    </td>

                    <td className="px-5 py-4 font-semibold text-emerald-400">
                      ₹{plan.price.toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {plan.features?.length || 0} Features
                    </td>

                    <td className="px-5 py-4">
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

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {formatDate(plan.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center">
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

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-800 px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-400">
              Page {pagination.currentPage} of {pagination.totalPages}
              {" · "}
              {pagination.totalRecords} total plans
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950">
                {currentPage}
              </span>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(pagination.totalPages, prev + 1)
                  )
                }
                disabled={currentPage >= pagination.totalPages}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {(showAddModal || selectedPlan) && (
        <AddMembershipModal
          plan={selectedPlan}
          onClose={() => {
            setShowAddModal(false);
            setSelectedPlan(null);
          }}
          onSuccess={() => {
            setShowAddModal(false);
            setSelectedPlan(null);
            setCurrentPage(1);
            fetchPlans();
          }}
        />
      )}

      {/* View Modal */}
      <ViewModal
        isOpen={!!viewingPlan}
        title="Membership Plan Details"
        data={
          viewingPlan
            ? [
                { label: "Plan Name", value: viewingPlan.name },
                {
                  label: "Duration",
                  value: `${viewingPlan.durationInDays} Days`,
                },
                {
                  label: "Price",
                  value: `₹${viewingPlan.price}`,
                },
                {
                  label: "Description",
                  value: viewingPlan.description || "N/A",
                },
                {
                  label: "Features",
                  value: viewingPlan.features?.length
                    ? viewingPlan.features.join(", ")
                    : "No features added",
                },
                {
                  label: "Status",
                  value: viewingPlan.isActive ? "Active" : "Inactive",
                },
                {
                  label: "Created At",
                  value: formatDate(viewingPlan.createdAt),
                },
              ]
            : []
        }
        onClose={() => setViewingPlan(null)}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmation
        isOpen={!!planToDelete}
        title="Delete Membership Plan"
        message="Are you sure you want to delete this membership plan? This action cannot be undone."
        itemName={planToDelete?.name}
        loading={deleteLoading}
        onConfirm={handleDeletePlan}
        onClose={() => {
          if (!deleteLoading) {
            setPlanToDelete(null);
          }
        }}
      />
    </div>
  );
}
