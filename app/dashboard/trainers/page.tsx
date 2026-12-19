
"use client";

import { useEffect, useState } from "react";
import {
  Dumbbell,
  UserPlus,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import AddTrainerModal from "./AddTrainerModal";
import EditTrainerModal from "./EditTrainerModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
import ViewModal from "@/components/common/ViewModal";
import ActionButtons from "@/components/common/ActionButtons";
import { isAxiosError } from "axios";

interface Trainer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: number;
  salary: number;
  image: string;
  availability: "Available" | "Unavailable";
  status: "Active" | "Inactive";
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
}

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalRecords: 0,
    limit: 10,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTrainer, setSelectedTrainer] =
    useState<Trainer | null>(null);
  const [trainerToDelete, setTrainerToDelete] =
    useState<Trainer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewingTrainer, setViewingTrainer] =
    useState<Trainer | null>(null);

  const fetchTrainers = async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/trainers", {
        params: {
          page: currentPage,
          limit: 10,
          search: search.trim(),
        },
      });

      setTrainers(response.data.data || []);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Fetch trainers error:", error);
      toast.error("Unable to fetch trainers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchTrainers();
    }, search ? 400 : 0);

    return () => clearTimeout(timeout);
  }, [currentPage, search]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDeleteTrainer = async () => {
    if (!trainerToDelete) return;

    try {
      setDeleting(true);

      const response = await api.delete(
        `/api/trainers/${trainerToDelete._id}`
      );

      if (response.data.success) {
        toast.success("Trainer deleted successfully.");

        setTrainerToDelete(null);

        if (trainers.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        } else {
          await fetchTrainers();
        }
      } else {
        toast.error(
          response.data.message || "Unable to delete trainer."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to delete trainer. Please try again."
        );
      } else {
        toast.error("Something went wrong while deleting the trainer.");
      }
    } finally {
      setDeleting(false);
    }
  };

  const getPageNumbers = () => {
    const total = pagination.totalPages;
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(total, currentPage + 2);

    return Array.from(
      { length: Math.max(0, end - start + 1) },
      (_, index) => start + index
    );
  };

  return (
    <div className="min-h-screen p-8 text-white">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Trainers</h1>
          <p className="mt-2 text-slate-400">
            Manage your gym trainers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 font-medium hover:bg-emerald-600"
        >
          <UserPlus size={20} />
          Add Trainer
        </button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">All Trainers</h2>
            <p className="mt-1 text-sm text-slate-400">
              {pagination.totalRecords} registered trainers
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search trainers..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-52 bg-transparent text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2
              className="mb-3 animate-spin text-emerald-400"
              size={35}
            />
            <p className="text-slate-400">Loading trainers...</p>
          </div>
        ) : trainers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Dumbbell size={45} className="mb-4 text-slate-600" />

            <h3 className="text-lg font-semibold">
              {search ? "No trainers found" : "No Trainers Yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try searching with another keyword."
                : "Your registered gym trainers will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-sm text-slate-400">
                    <th className="px-4 py-4">Trainer</th>
                    <th className="px-4 py-4">Specialization</th>
                    <th className="px-4 py-4">Experience</th>
                    <th className="px-4 py-4">Availability</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {trainers.map((trainer) => (
                    <tr
                      key={trainer._id}
                      className="border-b border-slate-800/70 hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium">{trainer.name}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {trainer.email}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-300">
                        {trainer.specialization}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-300">
                        {trainer.experience} years
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            trainer.availability === "Available"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {trainer.availability}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            trainer.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {trainer.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <ActionButtons
                          onView={() => setViewingTrainer(trainer)}
                          onEdit={() => setSelectedTrainer(trainer)}
                          onDelete={() => setTrainerToDelete(trainer)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
                <p className="text-sm text-slate-400">
                  Page {currentPage} of {pagination.totalPages}
                  {" "}· {pagination.totalRecords} trainers
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((prev) => prev - 1)
                    }
                    className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {getPageNumbers().map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 min-w-9 rounded-lg px-3 text-sm ${
                        currentPage === page
                          ? "bg-emerald-500 text-white"
                          : "border border-slate-700 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === pagination.totalPages}
                    onClick={() =>
                      setCurrentPage((prev) => prev + 1)
                    }
                    className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showAddModal && (
        <AddTrainerModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchTrainers}
        />
      )}

      {selectedTrainer && (
        <EditTrainerModal
          trainer={selectedTrainer}
          onClose={() => setSelectedTrainer(null)}
          onSuccess={fetchTrainers}
        />
      )}

      <ViewModal
        isOpen={!!viewingTrainer}
        title="Trainer Details"
        onClose={() => setViewingTrainer(null)}
        data={
          viewingTrainer
            ? [
                { label: "Name", value: viewingTrainer.name },
                { label: "Email", value: viewingTrainer.email },
                { label: "Phone", value: viewingTrainer.phone },
                {
                  label: "Specialization",
                  value: viewingTrainer.specialization,
                },
                {
                  label: "Experience",
                  value: `${viewingTrainer.experience} years`,
                },
                { label: "Salary", value: `₹${viewingTrainer.salary}` },
                {
                  label: "Availability",
                  value: viewingTrainer.availability,
                },
                { label: "Status", value: viewingTrainer.status },
              ]
            : []
        }
      />

      <DeleteConfirmation
        isOpen={!!trainerToDelete}
        title="Delete Trainer"
        message="Are you sure you want to delete this trainer? This action cannot be undone."
        itemName={trainerToDelete?.name}
        loading={deleting}
        onConfirm={handleDeleteTrainer}
        onClose={() => setTrainerToDelete(null)}
      />
    </div>
  );
}
