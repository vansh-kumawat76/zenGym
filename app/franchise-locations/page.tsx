"use client";

// UI 5: PHOTO CAROUSEL - cinematic dark, tall photo cards, horizontal scroll
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import api from "@/lib/axios";

type FranchiseLocation = { _id: string; city: string; franchiseCount: number };

const images = [
  "https://vorzagym.pl/images/about.webp",
  "https://www.elitefitnessbd.com/assets/images/gym-interior.png",
  "https://images.ctfassets.net/iwhmgf6ws413/3pXxCYmxz1w4I4A11VPM01/2fe07a5f49ab021d8671612c1c176d7a/clubs-amsterdam-beethovenstraat-image-slider-01-tablet.webp",
];

export default function FranchiseLocationsPage() {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const [locations, setLocations] = useState<FranchiseLocation[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/api/public/franchise-locations");
      if (res.data.success) setLocations(res.data.locations || []);
      else setError("Unable to load franchise locations.");
    } catch {
      setError("Unable to load locations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const back = () =>
    window.history.length > 1 ? router.back() : router.push("/");

  const scroll = (dir: 1 | -1) =>
    trackRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });

  const filtered = useMemo(
    () =>
      locations
        .filter((l) => l.city.toLowerCase().includes(search.trim().toLowerCase()))
        .sort((a, b) => b.franchiseCount - a.franchiseCount),
    [locations, search]
  );

  const total = locations.reduce((t, l) => t + l.franchiseCount, 0);

  return (
    <main className="min-h-screen overflow-hidden bg-[#0c0a0a] text-white">
      {/* background glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-red-700/20 blur-[150px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-red-900/20 blur-[150px]" />
      </div>

      <div className="relative mx-auto max-w-[1500px] px-6 py-8 md:px-12">
        {/* top */}
        <div className="flex items-center justify-between">
          <button
            onClick={back}
            className="group flex items-center gap-3 text-sm font-semibold text-white/80 transition-colors hover:text-white"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full border border-white/20 transition-all group-hover:border-red-500 group-hover:bg-red-600">
              <ArrowLeft size={18} />
            </span>
            Back
          </button>

          <p className="text-lg font-black tracking-widest">
            ZEN<span className="text-red-500">GYM</span>
          </p>
        </div>

        {/* heading */}
        <div className="mt-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-red-500">
              {total} franchises · {locations.length} cities
            </p>
            <h1 className="text-5xl font-black leading-[1] tracking-tight md:text-8xl">
              Choose your
              <br />
              <span className="font-serif italic font-medium text-red-500">
                city.
              </span>
            </h1>
          </motion.div>

          <div className="flex w-full items-center gap-3 rounded-full border border-white/15 bg-white/5 px-6 py-4 backdrop-blur md:max-w-sm">
            <Search size={19} className="text-red-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-white/40"
            />
          </div>
        </div>

        {/* carousel */}
        <div className="mt-14">
          {loading ? (
            <div className="flex gap-6 overflow-hidden">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-[460px] w-[300px] shrink-0 animate-pulse rounded-[2rem] bg-white/5"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-500/20 py-14 text-center">
              <p className="text-red-400">{error}</p>
              <button
                onClick={load}
                className="mt-5 rounded-full bg-red-600 px-6 py-3 text-sm font-bold"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-20 text-center text-white/50">No city found.</p>
          ) : (
            <>
              <div
                ref={trackRef}
                className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {filtered.map((l, i) => (
                  <motion.article
                    key={l._id}
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i, 6) * 0.08 }}
                    whileHover={{ y: -10 }}
                    className="group relative h-[460px] w-[300px] shrink-0 snap-start overflow-hidden rounded-[2rem] md:h-[520px] md:w-[340px]"
                  >
                    <img
                      src={images[i % images.length]}
                      alt={l.city}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />

                    <div className="absolute left-5 top-5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold backdrop-blur-md">
                      #{String(i + 1).padStart(2, "0")}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <h3 className="text-4xl font-black leading-none">
                        {l.city}
                      </h3>

                      <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-4">
                        <div>
                          <p className="text-3xl font-black text-red-500">
                            {l.franchiseCount}
                          </p>
                          <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60">
                            Franchises
                          </p>
                        </div>
                        <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-black transition-all group-hover:bg-red-600 group-hover:text-white">
                          <ArrowRight size={20} />
                        </span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => scroll(-1)}
                  aria-label="Previous"
                  className="grid h-12 w-12 place-items-center rounded-full border border-white/20 transition-colors hover:bg-white hover:text-black"
                >
                  <ChevronLeft />
                </button>
                <button
                  onClick={() => scroll(1)}
                  aria-label="Next"
                  className="grid h-12 w-12 place-items-center rounded-full bg-red-600 transition-colors hover:bg-red-500"
                >
                  <ChevronRight />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
