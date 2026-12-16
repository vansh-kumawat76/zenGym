
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Scale,
  Ruler,
  CalendarDays,
  TrendingUp,
  RefreshCw,
  Loader2,
  AlertCircle,
  ClipboardList,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

type ProgressRecord = {
  _id: string;
  weight: number;
  height?: number;
  bodyFat?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  arms?: number;
  thighs?: number;
  notes?: string;
  recordedAt: string;
};

export default function MemberProgressPage() {
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/member/progress");

      const data = response.data?.data;

      setRecords(Array.isArray(data) ? data : []);
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "Unable to load your progress.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const latest = records[0];

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const measurements = [
    { label: "Height", value: latest?.height, unit: "cm" },
    { label: "Body Fat", value: latest?.bodyFat, unit: "%" },
    { label: "Chest", value: latest?.chest, unit: "cm" },
    { label: "Waist", value: latest?.waist, unit: "cm" },
    { label: "Hips", value: latest?.hips, unit: "cm" },
    { label: "Arms", value: latest?.arms, unit: "cm" },
    { label: "Thighs", value: latest?.thighs, unit: "cm" },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-orange-500">
            FITNESS TRACKER
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            My Progress
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track your fitness journey and body measurements.
          </p>
        </div>

        <button
          onClick={fetchProgress}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-500 dark:bg-orange-950/40">
            <Activity size={28} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
            No Progress Records Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
            Your trainer will add your fitness measurements here. Your progress
            history will appear once your first record is created.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Current Weight
                </p>
                <Scale className="text-orange-500" size={21} />
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {latest?.weight ?? "--"}
                </span>
                <span className="text-sm text-gray-500">kg</span>
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Latest recorded weight
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Records
                </p>
                <ClipboardList className="text-orange-500" size={21} />
              </div>
              <div className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">
                {records.length}
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Progress updates
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Last Updated
                </p>
                <CalendarDays className="text-orange-500" size={21} />
              </div>
              <div className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                {latest?.recordedAt
                  ? formatDate(latest.recordedAt)
                  : "--"}
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Latest progress entry
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-orange-100 p-2 text-orange-500 dark:bg-orange-950/40">
                <Ruler size={20} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">
                  Body Measurements
                </h2>
                <p className="text-xs text-gray-500">
                  Your latest recorded measurements
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {measurements.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/70"
                >
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {item.label}
                  </p>
                  <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                    {item.value ?? "--"}
                    <span className="ml-1 text-xs font-normal text-gray-500">
                      {item.unit}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-orange-100 p-2 text-orange-500 dark:bg-orange-950/40">
                <TrendingUp size={20} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">
                  Progress History
                </h2>
                <p className="text-xs text-gray-500">
                  Your previous fitness records
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {records.map((record, index) => (
                <div
                  key={record._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center dark:border-gray-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950/40">
                      <Scale size={19} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {record.weight} kg
                        {index === 0 && (
                          <span className="ml-2 rounded-full bg-orange-100 px-2 py-1 text-[10px] font-semibold text-orange-600 dark:bg-orange-950/40">
                            LATEST
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(record.recordedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                    {record.bodyFat != null && (
                      <span>Body Fat: {record.bodyFat}%</span>
                    )}
                    {record.waist != null && (
                      <span>Waist: {record.waist} cm</span>
                    )}
                    {record.chest != null && (
                      <span>Chest: {record.chest} cm</span>
                    )}
                  </div>

                  {record.notes && (
                    <p className="text-sm text-gray-500 sm:max-w-xs">
                      {record.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
