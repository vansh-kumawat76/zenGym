
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  CreditCard,
  Download,
  LogOut,
  ShieldCheck,
  Loader2,
  Dumbbell,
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
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  membership: {
    plan: string;
    durationInDays: number | null;
    price: number | null;
    startDate: string | null;
    endDate: string | null;
    status: string;
  };
  qrCodeId: string;
}

export default function MemberDashboardPage() {
  const router = useRouter();

  const [member, setMember] = useState<MemberData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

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

        if (error.response?.status === 401) {
          router.replace("/");
          return;
        }

        if (error.response?.status === 403) {
          router.replace("/");
          return;
        }

        toast.error(
          error.response?.data?.message ||
            "Unable to load your profile."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [router]);

  const downloadQR = () => {
    const svg = document.getElementById("member-dashboard-qr");

    if (!svg) {
      toast.error("QR code not found.");
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 500;
      canvas.height = 500;

      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(url);
        toast.error("Unable to download QR code.");
        return;
      }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, 500, 500);
      context.drawImage(image, 0, 0, 500, 500);

      const link = document.createElement("a");
      link.download = "ZenGym-Member-QR.png";
      link.href = canvas.toDataURL("image/png");
      link.click();

      URL.revokeObjectURL(url);
      toast.success("QR code downloaded successfully.");
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      toast.error("Unable to download QR code.");
    };

    image.src = url;
  };

  const logout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await api.post("/api/auth/logout");

      toast.success("Logged out successfully.");

      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error("Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  };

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
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <Loader2 className="animate-spin mr-3" size={22} />
        Loading your dashboard...
      </div>
    );
  }

  if (!member) return null;

  const { personalInfo, membership, emergencyContact } = member;

  const statusColors: Record<string, string> = {
    active: "bg-green-500/15 text-green-400",
    pending: "bg-yellow-500/15 text-yellow-400",
    expired: "bg-red-500/15 text-red-400",
    paused: "bg-orange-500/15 text-orange-400",
    cancelled: "bg-red-500/15 text-red-400",
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/70">
        <div className="max-w-7xl mx-auto px-5 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500 p-2 rounded-xl">
              <Dumbbell size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                Zen<span className="text-orange-500">Gym</span>
              </h1>
              <p className="text-xs text-slate-400">Member Portal</p>
            </div>
          </div>

          <button
            onClick={logout}
            disabled={loggingOut}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 hover:bg-white/10 transition disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <LogOut size={17} />
            )}
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-10">
        <section className="mb-8">
          <p className="text-orange-500 font-semibold text-sm">
            MEMBER DASHBOARD
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mt-2">
            Welcome, {personalInfo.name}!
          </h2>

          <p className="text-slate-400 mt-2">
            Manage your profile, membership and gym access.
          </p>
        </section>

        <div className="grid lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="text-orange-500" />
                <h3 className="text-xl font-bold">
                  Personal Information
                </h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <InfoItem icon={<User />} label="Full Name" value={personalInfo.name} />
                <InfoItem icon={<Mail />} label="Email" value={personalInfo.email} />
                <InfoItem icon={<Phone />} label="Phone" value={personalInfo.phone || "Not provided"} />
                <InfoItem icon={<Calendar />} label="Date of Birth" value={formatDate(personalInfo.dateOfBirth)} />
                <InfoItem icon={<User />} label="Gender" value={personalInfo.gender || "Not provided"} />
                <InfoItem icon={<MapPin />} label="Address" value={personalInfo.address || "Not provided"} />
              </div>
            </div>

            {/* Membership Details */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="text-orange-500" />
                <h3 className="text-xl font-bold">
                  Membership Details
                </h3>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-slate-400 text-sm">
                    Current Plan
                  </p>

                  <h4 className="text-2xl font-bold mt-1">
                    {membership.plan}
                  </h4>
                </div>

                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold capitalize ${
                    statusColors[membership.status] ||
                    "bg-slate-700 text-white"
                  }`}
                >
                  {membership.status}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <InfoItem icon={<Calendar />} label="Start Date" value={formatDate(membership.startDate)} />
                <InfoItem icon={<Calendar />} label="End Date" value={formatDate(membership.endDate)} />
                <InfoItem
                  icon={<Calendar />}
                  label="Duration"
                  value={
                    membership.durationInDays
                      ? `${membership.durationInDays} Days`
                      : "Not available"
                  }
                />
                <InfoItem
                  icon={<CreditCard />}
                  label="Plan Price"
                  value={
                    membership.price != null
                      ? `₹${membership.price}`
                      : "Not available"
                  }
                />
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-5">
                Emergency Contact
              </h3>

              <div className="grid sm:grid-cols-2 gap-5">
                <InfoItem icon={<User />} label="Contact Name" value={emergencyContact.name || "Not provided"} />
                <InfoItem icon={<Phone />} label="Contact Phone" value={emergencyContact.phone || "Not provided"} />
                <InfoItem icon={<User />} label="Relationship" value={emergencyContact.relationship || "Not provided"} />
              </div>
            </div>
          </section>

          {/* Permanent QR Code */}
          <aside>
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 text-center sticky top-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <ShieldCheck className="text-orange-500" />
                <h3 className="text-xl font-bold">
                  My Gym QR Code
                </h3>
              </div>

              <p className="text-slate-400 text-sm mb-6">
                Show this permanent QR code to the gym trainer or admin for attendance.
              </p>

              <div className="bg-white rounded-2xl p-5 inline-block">
                <QRCode
                  id="member-dashboard-qr"
                  value={member.qrCodeId}
                  size={200}
                />
              </div>

              <p className="text-xs text-slate-400 mt-4">
                Member QR ID
              </p>

              <p className="font-mono text-sm text-orange-400 mt-1 break-all">
                {member.qrCodeId}
              </p>

              <button
                onClick={downloadQR}
                className="w-full mt-6 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <Download size={18} />
                Download QR Code
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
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
