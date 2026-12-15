
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
} from "lucide-react";

import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import AddMemberModal from "./AddMemberModal";
import { isAxiosError } from "axios";
import ActionButtons from "@/components/common/ActionButtons";
import ViewModal from "@/components/common/ViewModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
import { toast } from "react-toastify";
import QRCode from "react-qr-code";
import { useRef } from "react";
type Member = {
  _id: string;
  qrCodeId : string;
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
  
};
export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [viewingMember, setViewingMember] = useState<Member | null >(null);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const qrCodeRef = useRef<SVGSVGElement | null>(null);
  // Fetch Members
  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/members");

      setMembers(response.data.data);
    } catch (error) {
      if (isAxiosError(error)) {
        if (!error.response) {
          setError(
            "Unable to connect to the server. Please check your connection and try again."
          );
        } else {
          setError(
            error.response.data?.message ||
            "We couldn't load the members. Please try again."
          );
        }
      } else {
        setError(
          "Something went wrong while loading members. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

const handleDeleteMember = async () => {
  if (!memberToDelete) return;

  try {
    setDeleteLoading(true);

    const response = await api.delete(
      `/api/members/${memberToDelete._id}`
    );

    if (response.data.success) {
      toast.success("Member deleted successfully.");
      setMemberToDelete(null);
      await fetchMembers();
    }
  } catch (error) {
    if (isAxiosError(error)) {
      toast.error(
        error.response?.data?.message ||
          "We couldn't delete this member. Please try again."
      );
    } else {
      toast.error("Something went wrong while deleting the member.");
    }
  } finally {
    setDeleteLoading(false);
  }
};

  // Fetch Members When Page Loads
  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Format Date
  const formatDate = (date: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search Members
  const filteredMembers = members.filter((member) => {
    const searchValue = search.toLowerCase().trim();

    return (
      member.userId?.name?.toLowerCase().includes(searchValue) ||
      member.userId?.email?.toLowerCase().includes(searchValue) ||
      member.userId?.phone?.toLowerCase().includes(searchValue) ||
      member.membershipPlanId?.name?.toLowerCase().includes(searchValue)
    );
  });



const handleDownloadQR = () => {
  const svg = document.getElementById("member-qr-code");

  if (!svg || !viewingMember) {
    toast.error("QR Code is not available.");
    return;
  }

  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], {
    type: "image/svg+xml;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${viewingMember.userId?.name || "member"}-QR.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
  toast.success("QR Code downloaded successfully.");
};


  return (
    <div className="min-h-screen p-8 text-white">

      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Members
          </h1>

          <p className="text-slate-400 mt-2">
            Manage your gym members.
          </p>
        </div>

        <button
onClick={() => {
  setSelectedMember(null);
  setShowAddModal(true);
}}
  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 px-4 py-3 rounded-lg font-medium transition-colors"
>
  <UserPlus size={20} />
  Add Member
</button>
      </div>

      {/* Members Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        {/* Search Header */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-semibold">
            All Members ({members.length})
          </h2>

          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              className="bg-transparent outline-none text-white w-full"
            />
          </div>
        </div>

        {/* Loading, Error and Members */}
        {loading ? (
          <Loading />

        ) : error ? (
          <ErrorMessage
            message={error}
            onRetry={fetchMembers}
          />

        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-slate-800 mb-5">
              <Users size={32} className="text-slate-400" />
            </div>

            <h3 className="text-lg font-semibold text-white">
              No Members Yet
            </h3>

            <p className="text-slate-400 text-sm mt-2 max-w-md">
              Your gym members will appear here once they are registered.
            </p>
          </div>

        ) : filteredMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search size={40} className="text-slate-500 mb-4" />

            <h3 className="text-lg font-semibold">
              No Matching Members
            </h3>

            <p className="text-slate-400 text-sm mt-2">
              Try searching with a different name, email or phone.
            </p>
          </div>

        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-sm">
                  <th className="py-4 px-3">Member</th>
                  <th className="py-4 px-3">Phone</th>
                  <th className="py-4 px-3">Membership Plan</th>
                  <th className="py-4 px-3">Start Date</th>
                  <th className="py-4 px-3">End Date</th>
                  <th className="py-4 px-3">Status</th>
                  <th className="py-4 px-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr
                    key={member._id}
                    className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-4 px-3">
                      <p className="font-medium">
                        {member.userId?.name || "Unknown"}
                      </p>

                      <p className="text-sm text-slate-400">
                        {member.userId?.email || "N/A"}
                      </p>
                    </td>

                    <td className="py-4 px-3 text-slate-300">
                      {member.userId?.phone || "N/A"}
                    </td>

                    <td className="py-4 px-3">
                      <p className="font-medium">
                        {member.membershipPlanId?.name || "N/A"}
                      </p>

                      <p className="text-sm text-slate-400">
                        {member.membershipPlanId
                          ? `₹${member.membershipPlanId.price}`
                          : ""}
                      </p>
                    </td>

                    <td className="py-4 px-3 text-slate-300">
                      {formatDate(member.membershipStartDate)}
                    </td>

                    <td className="py-4 px-3 text-slate-300">
                      {formatDate(member.membershipEndDate)}
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          member.membershipStatus === "active"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : member.membershipStatus === "expired"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-yellow-500/10 text-yellow-400"
                        }`}
                      >
                        {member.membershipStatus}
                      </span>
                    </td>
                    <td className="py-4 px-3">
  <div className="flex justify-end">
    <ActionButtons
  onView={() => setViewingMember(member)}
  onEdit={() => setSelectedMember(member)}
  onDelete={() => setMemberToDelete(member)}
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
      {/* Add Member Modal */}
{(showAddModal || selectedMember) && (
  <AddMemberModal
    member={selectedMember}
    onClose={() => {
      setShowAddModal(false);
      setSelectedMember(null);
    }}
    onSuccess={fetchMembers}
  />
)}


{viewingMember && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">
          Member Details
        </h2>
        <button
          onClick={() => setViewingMember(null)}
          className="text-2xl text-gray-500 hover:text-gray-900"
        >
          &times;
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          ["Name", viewingMember.userId?.name || "N/A"],
          ["Email", viewingMember.userId?.email || "N/A"],
          ["Phone", viewingMember.userId?.phone || "N/A"],
          ["Membership Plan", viewingMember.membershipPlanId?.name || "N/A"],
          [
            "Plan Price",
            viewingMember.membershipPlanId
              ? `₹${viewingMember.membershipPlanId.price}`
              : "N/A",
          ],
          ["Start Date", formatDate(viewingMember.membershipStartDate)],
          ["End Date", formatDate(viewingMember.membershipEndDate)],
          ["Status", viewingMember.membershipStatus],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-gray-50 p-3">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="font-medium text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-center rounded-xl border border-gray-200 p-5">
        <h3 className="mb-3 text-lg font-semibold text-gray-900">
          Member Attendance QR
        </h3>

        {viewingMember.qrCodeId ? (
          <>
            <QRCode
             id="member-qr-code"
              value={viewingMember.qrCodeId}
              size={180}
            />
            <p className="mt-3 text-sm text-gray-600">
              {viewingMember.qrCodeId}
            </p>
            <button
              onClick={handleDownloadQR}
              className="mt-4 rounded-lg bg-orange-500 px-5 py-2 font-medium text-white hover:bg-orange-600"
            >
              Download QR Code
            </button>
          </>
        ) : (
          <p className="text-sm text-red-500">
            QR Code not available. Please refresh members.
          </p>
        )}
      </div>
    </div>
  </div>
)}

{memberToDelete && (
  <DeleteConfirmation
    isOpen={!!memberToDelete}
    title="Delete Member"
    message="Are you sure you want to delete this member? This action cannot be undone."
    itemName={memberToDelete.userId?.name || "Unknown Member"}
    loading={deleteLoading}
    onConfirm={handleDeleteMember}
    onClose={() => setMemberToDelete(null)}
  />
)}
    </div>
  );
}
