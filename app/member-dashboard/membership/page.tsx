
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Calendar,
  Clock,
  IndianRupee,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

interface MembershipData {
  plan: string;
  durationInDays: number | null;
  price: number | null;
  startDate: string | null;
  endDate: string | null;
  status: string;
}

export default function MyMembershipPage() {
  const router = useRouter();
  const [membership, setMembership] = useState<MembershipData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchMembership = async () => {
      try {
        const response = await api.get("/api/members/profile");

        if (active) {
          setMembership(response.data.data.membership);
        }
      } catch (error: any) {
        if (!active) return;

        if ([401, 403].includes(error.response?.status)) {
          router.replace("/");
          return;
        }

        toast.error(
          error.response?.data?.message ||
          "Unable to load membership details."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMembership();

    return () => {
      active = false;
    };
  }, [router]);

  const formatDate = (date: string | null) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusColors: Record<string, string> = {
    active: "bg-green-500/15 text-green-400",
    pending: "bg-yellow-500/15 text-yellow-400",
    expired: "bg-red-500/15 text-red-400",
    paused: "bg-orange-500/15 text-orange-400",
    cancelled: "bg-red-500/15 text-red-400",
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <Loader2 className="animate-spin mr-3" size={22} />
        Loading membership...
      </div>
    );
  }

  if (!membership) return null;

  return (
    <div className="min-h-screen px-5 py-10 md:px-10 text-white">
      <div className="max-w-5xl mx-auto">
        <section className="mb-10">
          <p className="text-orange-500 font-semibold text-sm tracking-wider">
            MEMBERSHIP
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            My Membership
          </h1>
          <p className="text-slate-400 mt-2">
            View your current gym membership and validity.
          </p>
        </section>

        <section className="bg-slate-900 border border-white/10 rounded-2xl p-6 md:p-8">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-orange-500/10 p-3 rounded-xl">
                <CreditCard className="text-orange-500" size={25} />
              </div>
              <div>
                <p className="text-sm text-slate-400">Current Plan</p>
                <h2 className="text-2xl font-bold mt-1">
                  {membership.plan}
                </h2>
              </div>
            </div>

            <span className={`px-4 py-2 rounded-full text-sm font-semibold capitalize ${
              statusColors[membership.status] || "bg-slate-700 text-white"
            }`}>
              {membership.status}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <InfoItem
              icon={<Calendar />}
              label="Start Date"
              value={formatDate(membership.startDate)}
            />
            <InfoItem
              icon={<Calendar />}
              label="Expiry Date"
              value={formatDate(membership.endDate)}
            />
            <InfoItem
              icon={<Clock />}
              label="Plan Duration"
              value={membership.durationInDays
                ? `${membership.durationInDays} Days`
                : "Not available"}
            />
            <InfoItem
              icon={<IndianRupee />}
              label="Plan Price"
              value={membership.price != null
                ? `₹${membership.price}`
                : "Not available"}
            />
          </div>
        </section>

        <div className="mt-6 flex gap-3 rounded-xl border border-orange-500/20 bg-orange-500/5 p-5">
          <ShieldCheck className="text-orange-500 shrink-0" />
          <p className="text-sm text-slate-300">
            Your membership information is managed by the ZenGym administration.
            Contact the gym administrator for plan changes or renewals.
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="text-orange-500 mt-1">{icon}</div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="font-medium mt-1">{value}</p>
      </div>
    </div>
  );
}
