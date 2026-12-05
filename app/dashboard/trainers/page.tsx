
"use client";

import { useEffect, useState } from "react";
import {
  Dumbbell,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  Users,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import AddTrainerModal from "./AddTrainerModal";
import EditTrainerModal from "./EditTrainerModal";
interface Trainer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: number;
  salary: number;
  availability: "Available" | "Unavailable";
  status: "Active" | "Inactive";
}

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const fetchTrainers = async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/trainers");

      setTrainers(response.data.data || []);
    } catch (error) {
      console.error("Fetch trainers error:", error);
      toast.error("Unable to fetch trainers.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrainer = async (id: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this trainer?"
  );

  if (!confirmed) return;

  try {
    const response = await api.delete(`/api/trainers/${id}`);

    if (response.data.success) {
      toast.success("Trainer deleted successfully.");
      fetchTrainers();
    } else {
      toast.error(response.data.message || "Unable to delete trainer.");
    }
  } catch (error) {
    console.error("Delete trainer error:", error);
    toast.error("Unable to delete trainer.");
  }
};

  useEffect(() => {
    fetchTrainers();
  }, []);

  const filteredTrainers = trainers.filter((trainer) =>
    `${trainer.name} ${trainer.email} ${trainer.specialization}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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
              {trainers.length} registered trainers
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search trainers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52 bg-transparent text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="mb-3 animate-spin text-emerald-400" size={35} />
            <p className="text-slate-400">Loading trainers...</p>
          </div>
        ) : filteredTrainers.length === 0 ? (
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
                {filteredTrainers.map((trainer) => (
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
                      <span className={`rounded-full px-3 py-1 text-xs ${
                        trainer.availability === "Available"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}>
                        {trainer.availability}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs ${
                        trainer.status === "Active"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                      }`}>
                        {trainer.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <button
  type="button"
  title="Edit trainer"
  onClick={() => setSelectedTrainer(trainer)}
  className="text-blue-400 hover:text-blue-300"
>
  <Pencil size={18} />
</button>

                        <button
  type="button"
  title="Delete trainer"
  onClick={() => handleDeleteTrainer(trainer._id)}
  className="text-red-400 hover:text-red-300"
>
  <Trash2 size={18} />
</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
    </div>
  );
}
