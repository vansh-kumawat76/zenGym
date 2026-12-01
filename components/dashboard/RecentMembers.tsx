
import { MoreHorizontal } from "lucide-react";

const members = [
  {
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    plan: "Premium",
    status: "Active",
    date: "28 Nov 2026",
  },
  {
    name: "Amit Verma",
    email: "amit@gmail.com",
    plan: "Basic",
    status: "Active",
    date: "27 Nov 2026",
  },
  {
    name: "Priya Singh",
    email: "priya@gmail.com",
    plan: "Standard",
    status: "Expired",
    date: "25 Nov 2026",
  },
];

export default function RecentMembers() {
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

        <button className="text-emerald-400 text-sm font-medium">
          View All
        </button>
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
            {members.map((member, index) => (
              <tr
                key={index}
                className="border-b border-slate-800 last:border-0 text-sm"
              >
                <td className="py-4">
                  <p className="text-white font-medium">
                    {member.name}
                  </p>
                  <p className="text-slate-400 text-xs mt-1">
                    {member.email}
                  </p>
                </td>

                <td className="py-4 text-slate-300">
                  {member.plan}
                </td>

                <td className="py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      member.status === "Active"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {member.status}
                  </span>
                </td>

                <td className="py-4 text-slate-400">
                  {member.date}
                </td>

                <td className="py-4 text-slate-400">
                  <MoreHorizontal size={20} />
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
}
