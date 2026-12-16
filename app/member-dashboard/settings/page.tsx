
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut,
  Loader2,
  Save,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

export default function MemberSettingsPage() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors: Record<string, string> = {};

    if (!currentPassword) {
      errors.currentPassword = "Current password is required.";
    }

    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    try {
      setLoading(true);

      const response = await api.patch("/api/member/settings/password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      toast.success(response.data.message || "Password changed successfully.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFieldErrors({});
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const response = await api.post("/api/auth/logout");

      toast.success(response.data.message || "Logout successful.");
      router.replace("/login");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to logout.");
      setLoggingOut(false);
    }
  };

  const inputClass =
    "w-full bg-[#09090b] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-orange-500 transition-colors";

  return (
    <main className="min-h-screen bg-[#09090b] text-white px-5 py-10 md:px-10">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-xl bg-orange-500/10 text-orange-500">
              <ShieldCheck size={25} />
            </div>
            <span className="text-orange-500 font-semibold text-sm uppercase tracking-wider">
              Account Security
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold">Settings</h1>
          <p className="text-gray-400 mt-2">
            Manage your account security and preferences.
          </p>
        </div>

        <section className="bg-[#18181b] border border-white/10 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-7">
            <LockKeyhole className="text-orange-500" size={24} />
            <div>
              <h2 className="text-xl font-bold">Change Password</h2>
              <p className="text-gray-400 text-sm">
                Keep your account secure with a strong password.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} noValidate className="space-y-5">
            {[
              {
                label: "Current Password",
                value: currentPassword,
                setter: setCurrentPassword,
                key: "currentPassword",
              },
              {
                label: "New Password",
                value: newPassword,
                setter: setNewPassword,
                key: "newPassword",
              },
              {
                label: "Confirm New Password",
                value: confirmPassword,
                setter: setConfirmPassword,
                key: "confirmPassword",
              },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-sm text-gray-300 mb-2">
                  {field.label}
                </label>

                <div className="relative">
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={field.value}
                    onChange={(e) => {
                      field.setter(e.target.value);
                      setFieldErrors((prev) => ({
                        ...prev,
                        [field.key]: "",
                      }));
                    }}
                    className={`${inputClass} pr-12`}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    autoComplete="off"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500"
                    aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                  >
                    {showPasswords ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {fieldErrors[field.key] && (
                  <p className="text-red-400 text-xs mt-2">
                    {fieldErrors[field.key]}
                  </p>
                )}
              </div>
            ))}

            <p className="text-gray-500 text-xs">
              New password must contain at least 8 characters.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={19} />
              ) : (
                <Save size={19} />
              )}
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>

        <section className="mt-7 bg-[#18181b] border border-white/10 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4">
            <LogOut className="text-orange-500" size={24} />
            <div>
              <h2 className="text-xl font-bold">Logout</h2>
              <p className="text-gray-400 text-sm">
                Securely sign out of your member account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center justify-center gap-2 border border-red-500/40 text-red-400 hover:bg-red-500/10 disabled:opacity-60 px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            {loggingOut ? (
              <Loader2 className="animate-spin" size={19} />
            ) : (
              <LogOut size={19} />
            )}
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </section>
      </div>
    </main>
  );
}
