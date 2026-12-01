
import { Settings, Building2, Mail, Phone } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="min-h-screen p-8 text-white">

      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-slate-400 mt-2">
          Manage your gym information and preferences.
        </p>
      </div>

      <div className="max-w-3xl bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <Settings className="text-emerald-400" size={24} />
          <h2 className="text-xl font-semibold">Gym Information</h2>
        </div>

        <div className="space-y-5">

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Gym Name
            </label>
            <div className="flex items-center gap-3 bg-slate-800 rounded-lg px-4 py-3">
              <Building2 size={18} className="text-slate-400" />
              <input
                type="text"
                defaultValue="ZenGym Fitness"
                className="bg-transparent outline-none w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Email Address
            </label>
            <div className="flex items-center gap-3 bg-slate-800 rounded-lg px-4 py-3">
              <Mail size={18} className="text-slate-400" />
              <input
                type="email"
                defaultValue="admin@zengym.com"
                className="bg-transparent outline-none w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Phone Number
            </label>
            <div className="flex items-center gap-3 bg-slate-800 rounded-lg px-4 py-3">
              <Phone size={18} className="text-slate-400" />
              <input
                type="tel"
                defaultValue="+91 9876543210"
                className="bg-transparent outline-none w-full"
              />
            </div>
          </div>

          <button className="bg-emerald-500 hover:bg-emerald-600 px-5 py-3 rounded-lg font-medium">
            Save Changes
          </button>

        </div>
      </div>
    </div>
  );
}
