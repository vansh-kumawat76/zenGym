
"use client";

import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { Download, ShieldCheck, Loader2, QrCode } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

type MemberData = {
  qrCodeId: string;
  userId?: {
    name?: string;
    email?: string;
  };
};

export default function MemberQRCodePage() {
  const [member, setMember] = useState<MemberData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/api/members/profile");

        if (!response.data.success) {
          throw new Error(response.data.message || "Unable to load QR code.");
        }

        setMember(response.data.member);
      } catch (error: any) {
        toast.error(
          error.response?.data?.message || error.message || "Failed to load QR code."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const downloadQR = () => {
    const svg = document.getElementById("member-qr-code");

    if (!svg || !member?.qrCodeId) {
      toast.error("QR code is not available.");
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      toast.error("Unable to download QR code.");
      return;
    }

    const image = new Image();
    const blob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);

    image.onload = () => {
      canvas.width = 1000;
      canvas.height = 1000;

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 50, 50, 900, 900);

      const link = document.createElement("a");
      link.download = `ZenGym-QR-${member.qrCodeId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      URL.revokeObjectURL(url);
      toast.success("QR code downloaded successfully!");
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      toast.error("Failed to generate QR image.");
    };

    image.src = url;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={36} />
      </div>
    );
  }

  if (!member?.qrCodeId) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-6">
        <p className="text-gray-400">QR code information is not available.</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white px-5 py-10 md:px-10">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-xl bg-orange-500/10 text-orange-500">
              <QrCode size={25} />
            </div>
            <span className="text-orange-500 font-semibold tracking-wider uppercase text-sm">
              Member Access
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold">
            My QR Code
          </h1>
          <p className="text-gray-400 mt-2">
            Your permanent gym identification QR code.
          </p>
        </div>

        <div className="max-w-xl mx-auto bg-[#18181b] border border-white/10 rounded-3xl p-6 md:p-10 text-center">
          <div className="flex justify-center mb-4">
            <ShieldCheck className="text-orange-500" size={32} />
          </div>

          <h2 className="text-xl font-bold mb-2">
            Your Gym Identity
          </h2>

          <p className="text-gray-400 text-sm mb-8">
            Show this QR code to your gym trainer or admin for attendance verification.
          </p>

          <div className="inline-block bg-white p-5 rounded-2xl">
            <QRCode
              id="member-qr-code"
              value={member.qrCodeId}
              size={220}
              level="H"
            />
          </div>

          <div className="mt-7">
            <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">
              Permanent Member QR ID
            </p>
            <p className="text-orange-500 font-bold text-lg break-all">
              {member.qrCodeId}
            </p>
          </div>

          <button
            onClick={downloadQR}
            className="mt-8 w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3.5 rounded-xl transition-colors"
          >
            <Download size={19} />
            Download QR Code
          </button>

          <p className="text-gray-500 text-xs mt-5">
            Keep your QR code safe and use it for gym attendance.
          </p>
        </div>
      </div>
    </main>
  );
}
