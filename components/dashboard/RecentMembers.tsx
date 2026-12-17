
"use client";

import { useEffect, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import api from "@/lib/axios";

type Member = {
  _id: string;
  userId?: {
    name?: string;
    email?: string;
  };
  membershipPlanId?: {
    name?: string;
  };
  membershipStatus?: string;
  createdAt?: string;
};

export default function RecentMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await api.get("/api/members");

        if (response.data.success) {
          setMembers(response.data.data.slice(0, 5));
        } else {
          setError("Unable to load members.");
        }
      } catch {
        setError("Failed to load recent members.");
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="mt-8 bg-slate-900 rounded-xl border border-slate-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">
            Recent Members
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Latest registered gym members
          </p>
        </div>

        <a
          href="/dashboard/members"
          className="text-orange-400 text-sm font-medium hover:text-orange-300"
        >
          View All
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-400 text-sm border-b border-slate-800">
              <th className="py-3">Member</th>
              <th className="py-3">Plan</th>
              <th className="py-3">Status</th>
              <th className="py-3">Join Date</th>
              <th className="py-3"></th>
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
                    className="border-b border-slate-800 last:border-0 text-sm"
                  >
                    <td className="py-4">
                      <p className="text-white font-medium">
                        {member.userId?.name || "Unknown"}
                      </p>
                      <p className="text-slate-400 text-xs mt-1">
                        {member.userId?.email || "—"}
                      </p>
                    </td>

                    <td className="py-4 text-slate-300">
                      {member.membershipPlanId?.name || "—"}
                    </td>

                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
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

                    <td className="py-4 text-slate-400">
                      <MoreHorizontal size={20} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
