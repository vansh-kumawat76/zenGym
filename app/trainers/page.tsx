
import { Dumbbell, UserPlus, Search } from "lucide-react";

export default function TrainersPage() {
  return (
    <div className="min-h-screen p-8 text-white">

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Trainers</h1>
          <p className="text-slate-400 mt-2">
            Manage your gym trainers.
          </p>
        </div>

        <button className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 px-4 py-3 rounded-lg font-medium">
          <UserPlus size={20} />
          Add Trainer
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">All Trainers</h2>

          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search trainers..."
              className="bg-transparent outline-none text-white"
            />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-16">
          <Dumbbell size={45} className="text-slate-600 mb-4" />

          <h3 className="text-lg font-semibold">
            Trainers Management
          </h3>

          <p className="text-slate-400 text-sm mt-2">
            Your registered gym trainers will appear here.
          </p>
        </div>

      </div>
    </div>
  );
}
