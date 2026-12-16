
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Loader2,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

interface MemberData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    dateOfBirth: string | null;
    gender: string;
    address: string;
  };
}

export default function MemberProfilePage() {
  const router = useRouter();

  const [member, setMember] = useState<MemberData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await api.get("/api/members/profile");

        if (active) {
          setMember(response.data.data);
        }
      } catch (error: any) {
        if (!active) return;

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          router.replace("/");
          return;
        }

        toast.error(
          error.response?.data?.message ||
          "Unable to load your profile."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <Loader2 className="animate-spin mr-3" size={22} />
        Loading your profile...
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-white">
        <div className="text-center">
          <User size={40} className="mx-auto text-orange-500 mb-4" />
          <h2 className="text-xl font-bold">Profile Unavailable</h2>
          <p className="text-slate-400 mt-2">
            Unable to load your member information.
          </p>
        </div>
      </div>
    );
  }

  const { personalInfo } = member;

  return (
    <div className="min-h-screen px-5 py-10 md:px-10 text-white">
      <div className="max-w-5xl mx-auto">
        <section className="mb-10">
          <p className="text-orange-500 font-semibold text-sm tracking-wider">
            MY ACCOUNT
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            My Profile
          </h1>

          <p className="text-slate-400 mt-2">
            View your personal information and account details.
          </p>
        </section>

        <section className="bg-slate-900 border border-white/10 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-orange-500/10 p-3 rounded-xl">
              <User className="text-orange-500" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Personal Information
              </h2>
              <p className="text-sm text-slate-400">
                Your registered details
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-8">
            <InfoItem
              icon={<User />}
              label="Full Name"
              value={personalInfo.name}
            />

            <InfoItem
              icon={<Mail />}
              label="Email Address"
              value={personalInfo.email}
            />

            <InfoItem
              icon={<Phone />}
              label="Phone Number"
              value={personalInfo.phone || "Not provided"}
            />

            <InfoItem
              icon={<Calendar />}
              label="Date of Birth"
              value={formatDate(personalInfo.dateOfBirth)}
            />

            <InfoItem
              icon={<User />}
              label="Gender"
              value={personalInfo.gender || "Not provided"}
            />

            <InfoItem
              icon={<MapPin />}
              label="Address"
              value={personalInfo.address || "Not provided"}
            />
          </div>
        </section>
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
    <div className="flex gap-3 min-w-0">
      <div className="text-orange-500 mt-1 shrink-0">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="font-medium mt-1 break-words">{value}</p>
      </div>
    </div>
  );
}
