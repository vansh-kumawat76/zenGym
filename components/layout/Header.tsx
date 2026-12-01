
import { Search, Bell, UserCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="flex items-center justify-between gap-4 mb-8">

      <div>
        <h2 className="text-2xl font-bold text-white">
          Welcome Back, Admin!
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Here's what's happening with your gym today.
        </p>
      </div>

      <div className="flex items-center gap-4">

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-4 py-2">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-white w-32"
          />
        </div>

        <button className="text-slate-300 hover:text-white">
          <Bell size={22} />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={32} className="text-emerald-400" />
          <span className="text-white font-medium">Admin</span>
        </div>

      </div>
    </header>
  );
}
