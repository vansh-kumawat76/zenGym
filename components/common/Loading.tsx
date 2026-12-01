
import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <LoaderCircle
        size={36}
        className="animate-spin text-emerald-400"
      />

      <p className="mt-4 text-sm text-slate-400">
        Loading, please wait...
      </p>
    </div>
  );
}
