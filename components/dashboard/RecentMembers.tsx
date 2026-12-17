
"use client";

import { useCallback, useEffect, useState } from "react";
import { MoreHorizontal, Eye, Pencil, Trash2, X } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import AddMemberModal from "@/app/dashboard/members/AddMemberModal";

type Member = {
  _id: string;
  userId: {
    _id?: string;
    name: string;
    email: string;
    phone: string;
  } | null;
  membershipPlanId: {
    _id?: string;
    name: string;
    durationInDays: number;
    price: number;
  } | null;
  dateOfBirth: string;
  gender: string;
  address: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  membershipStartDate: string;
  membershipEndDate: string;
  membershipStatus: string;
  createdAt?: string;
};

export default function RecentMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [viewingMember, setViewingMember] = useState<Member | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/members");

      if (response.data.success) {
        setMembers((response.data.data || []).slice(0, 5));
      } else {
        setError("Unable to load members.");
      }
    } catch {
      setError("Failed to load recent members.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleDelete = async () => {
    if (!deletingMember) return;

    try {
      setDeleteLoading(true);

      const response = await api.delete(
        `/api/members/${deletingMember._id}`
      );

      if (response.data.success) {
        toast.success("Member deleted successfully.");
        setDeletingMember(null);
        await fetchMembers();
      } else {
        toast.error(response.data.message || "Unable to delete member.");
      }
    } catch (error) {
      toast.error(
        isAxiosError(error)
          ? error.response?.data?.message || "Unable to delete member."
          : "Something went wrong."
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Recent Members
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Latest registered gym members
            </p>
          </div>

          <a
            href="/dashboard/members"
            className="text-sm font-medium text-orange-400 hover:text-orange-300"
          >
            View All
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-sm text-slate-400">
                <th className="py-3">Member</th>
                <th className="py-3">Plan</th>
                <th className="py-3">Status</th>
                <th className="py-3">Join Date</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Loading members...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-red-400">
                    {error}
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No members found.
                  </td>
                </tr>
              ) : (
                members.map((member) => {
                  const status = member.membershipStatus || "unknown";
                  const isActive = status.toLowerCase() === "active";

                  return (
                    <tr
                      key={member._id}
                      className="border-b border-slate-800 text-sm last:border-0"
                    >
                      <td className="py-4">
                        <p className="font-medium text-white">
                          {member.userId?.name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {member.userId?.email || "—"}
                        </p>
                      </td>

                      <td className="py-4 text-slate-300">
                        {member.membershipPlanId?.name || "—"}
                      </td>

                      <td className="py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            isActive
                              ? "bg-orange-500/10 text-orange-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="py-4 text-slate-400">
                        {formatDate(member.createdAt)}
                      </td>

                      <td className="relative py-4">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenu(
                              openMenu === member._id ? null : member._id
                            )
                          }
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                          aria-label="Member actions"
                        >
                          <MoreHorizontal size={20} />
                        </button>

                        {openMenu === member._id && (
                          <div className="absolute right-8 top-10 z-30 w-36 rounded-lg border border-slate-700 bg-slate-800 p-1 shadow-xl">
                            <button
                              type="button"
                              onClick={() => {
                                setViewingMember(member);
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-700"
                            >
                              <Eye size={16} /> View
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingMember(member);
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-700"
                            >
                              <Pencil size={16} /> Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setDeletingMember(member);
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-400 hover:bg-slate-700"
                            >
                              <Trash2 size={16} /> Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Member Modal */}
      {viewingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Member Details
              </h2>
              <button
                type="button"
                onClick={() => setViewingMember(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              {[
                ["Name", viewingMember.userId?.name],
                ["Email", viewingMember.userId?.email],
                ["Phone", viewingMember.userId?.phone],
                ["Plan", viewingMember.membershipPlanId?.name],
                ["Plan Price", `₹${viewingMember.membershipPlanId?.price ?? "—"}`],
                ["Status", viewingMember.membershipStatus],
                ["Start Date", formatDate(viewingMember.membershipStartDate)],
                ["End Date", formatDate(viewingMember.membershipEndDate)],
                ["Address", viewingMember.address],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-800 pb-3"
                >
                  <span className="text-slate-400">{label}</span>
                  <span className="text-right text-white">{value || "—"}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setViewingMember(null)}
              className="mt-6 w-full rounded-lg bg-slate-800 py-3 text-white hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <AddMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSuccess={fetchMembers}
        />
      )}

      {/* Delete Confirmation */}
      {deletingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">
              Delete Member
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Are you sure you want to delete{" "}
              <span className="font-medium text-white">
                {deletingMember.userId?.name || "this member"}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setDeletingMember(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleteLoading}
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleteLoading ? "Deleting..." : "Delete Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
