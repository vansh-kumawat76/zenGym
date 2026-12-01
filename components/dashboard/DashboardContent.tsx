
import {
  Users,
  UserCheck,
  Dumbbell,
  IndianRupee,
} from "lucide-react";

import Header from "@/components/layout/Header";
import RecentMembers from "@/components/dashboard/RecentMembers";

export default function DashboardContent() {
  return (
    <div className="flex-1 p-8 text-white">
      <Header />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <div className="bg-slate-900 p-6 rounded-xl">
          <Users className="text-emerald-400 mb-4" size={28} />
          <p className="text-slate-400">Total Members</p>
          <h2 className="text-3xl font-bold mt-2">250</h2>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <UserCheck className="text-emerald-400 mb-4" size={28} />
          <p className="text-slate-400">Active Memberships</p>
          <h2 className="text-3xl font-bold mt-2">180</h2>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <Dumbbell className="text-emerald-400 mb-4" size={28} />
          <p className="text-slate-400">Total Trainers</p>
          <h2 className="text-3xl font-bold mt-2">12</h2>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <IndianRupee className="text-emerald-400 mb-4" size={28} />
          <p className="text-slate-400">Monthly Revenue</p>
          <h2 className="text-3xl font-bold mt-2">₹85,000</h2>
        </div>

      </div>

      <RecentMembers />

    </div>
  );
}
