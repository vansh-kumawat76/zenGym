"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  motion,
  AnimatePresence,
  animate,
  useInView,
  useScroll,
  useTransform,
} from "motion/react";
import {
  MapPin,
  Building2,
  Search,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  Dumbbell,
  RefreshCw,
  Sparkles,
  Users,
  Home,
  X,
  Crown,
  ShieldCheck,
  Clock,
  HeartPulse,
  Trophy,
} from "lucide-react";
import api from "@/lib/axios";

type FranchiseLocation = {
  _id: string;
  city: string;
  franchiseCount: number;
  latitude: number;
  longitude: number;
};

type SortMode = "az" | "most";

const FranchiseMap = dynamic(() => import("@/components/FranchiseMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[450px] items-center justify-center rounded-2xl border border-white/10 bg-[#141414] text-slate-400">
      Loading India Map...
    </div>
  ),
});

const galleryImages = [
  "https://vorzagym.pl/images/about.webp",
  "https://www.elitefitnessbd.com/assets/images/gym-interior.png",
  "https://images.ctfassets.net/iwhmgf6ws413/3pXxCYmxz1w4I4A11VPM01/2fe07a5f49ab021d8671612c1c176d7a/clubs-amsterdam-beethovenstraat-image-slider-01-tablet.webp",
];

const perks = [
  {
    icon: Trophy,
    title: "Premium Equipment",
    text: "World-class machines and free weights in every ZenGym branch.",
  },
  {
    icon: HeartPulse,
    title: "Expert Trainers",
    text: "Certified coaches who build plans around your goals.",
  },
  {
    icon: Clock,
    title: "Flexible Timings",
    text: "Early morning to late night, train whenever suits you.",
  },
  {
    icon: ShieldCheck,
    title: "One Membership",
    text: "A single ZenGym identity that works across the network.",
  },
];

/* ---------- Animated number ---------- */
function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;

    const controls = animate(0, value, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

/* ---------- Skeleton card ---------- */
function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#141414]">
      <div className="h-64 animate-pulse bg-white/5" />
      <div className="space-y-4 p-6">
        <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
        <div className="h-7 w-40 animate-pulse rounded bg-white/10" />
        <div className="h-px w-full bg-white/10" />
        <div className="h-5 w-full animate-pulse rounded bg-white/5" />
      </div>
    </div>
  );
}

export default function FranchiseLocationsPage() {
  const router = useRouter();

  const [locations, setLocations] = useState<FranchiseLocation[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("az");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTop, setShowTop] = useState(false);
  const [navSolid, setNavSolid] = useState(false);

  // FIX: Current year is calculated after the component mounts.
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroBgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/public/franchise-locations");

      if (response.data.success) {
        setLocations(response.data.locations || []);
      } else {
        setError("Unable to load franchise locations.");
      }
    } catch (err) {
      console.error("Franchise locations error:", err);
      setError("Unable to load locations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setNavSolid(window.scrollY > 40);
      setShowTop(window.scrollY > 700);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const filteredLocations = useMemo(() => {
    const list = locations.filter((location) =>
      location.city.toLowerCase().includes(search.trim().toLowerCase()),
    );

    return [...list].sort((a, b) =>
      sort === "az"
        ? a.city.localeCompare(b.city)
        : b.franchiseCount - a.franchiseCount,
    );
  }, [locations, search, sort]);

  const totalFranchises = locations.reduce(
    (total, location) => total + location.franchiseCount,
    0,
  );

  const topCityId = useMemo(() => {
    if (locations.length === 0) return null;

    return [...locations].sort((a, b) => b.franchiseCount - a.franchiseCount)[0]
      ._id;
  }, [locations]);

  const marqueeCities =
    locations.length > 0
      ? locations.map((l) => l.city)
      : ["Delhi", "Mumbai", "Jaipur", "Pune", "Bengaluru", "Hyderabad"];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080808] text-white selection:bg-orange-500 selection:text-black">
      {/* ================= TOP NAVBAR ================= */}
      {/* ================= MINIMAL TOP HEADER ================= */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          navSolid
            ? "border-b border-white/10 bg-black/70 backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          {/* Back + Home */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              aria-label="Go back"
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2.5 text-sm font-semibold backdrop-blur-md transition-all hover:border-orange-500/60 hover:bg-orange-500 hover:text-black"
            >
              <ArrowLeft
                size={17}
                className="transition-transform group-hover:-translate-x-1"
              />
              <span className="hidden sm:inline">Back</span>
            </button>

            <Link
              href="/"
              aria-label="Home"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 backdrop-blur-md transition-all hover:border-orange-500/60 hover:text-orange-400"
            >
              <Home size={17} />
            </Link>
          </div>

          {/* ZenGym Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-black">
              <Dumbbell size={19} />
            </span>
            <span className="text-lg font-black tracking-tight">
              ZEN<span className="text-orange-500">GYM</span>
            </span>
          </Link>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] items-center overflow-hidden"
      >
        <motion.div
          style={{
            y: heroBgY,
            backgroundImage: `url("${galleryImages[0]}")`,
          }}
          className="absolute inset-0 scale-110 bg-cover bg-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/50" />

        <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-orange-600/25 blur-[120px]" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-orange-500/20 blur-[120px]" />

        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative mx-auto w-full max-w-7xl px-6 pb-24 pt-36 md:px-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-400 backdrop-blur-md">
              <Sparkles size={14} />
              ZenGym Nationwide Network
            </div>

            <h1 className="text-3xl font-black leading-[1.05] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
              STRONGER
              <br />
              <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-amber-400 bg-clip-text text-transparent">
                TOGETHER.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              Explore ZenGym franchise locations across India and discover our
              growing network of modern gyms, fitness centers and training
              facilities. Find a ZenGym location near you and start your fitness
              journey.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#locations"
                className="inline-flex items-center gap-3 rounded-full bg-orange-500 px-8 py-4 text-sm font-bold text-black shadow-[0_0_40px_-5px_rgba(249,115,22,0.7)] transition-all hover:scale-105 hover:bg-orange-400"
              >
                Explore Locations
                <ArrowUpRight size={19} />
              </a>

              <button
                onClick={handleBack}
                className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-8 py-4 text-sm font-bold backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/10"
              >
                <ArrowLeft size={18} />
                Go Back
              </button>
            </div>
          </motion.div>
        </motion.div>

        <div className="absolute bottom-10 right-10 hidden text-right lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-400">
            Train · Track · Grow
          </p>
          <p className="mt-2 text-sm text-white/50">
            Built for every fitness journey.
          </p>
        </div>
      </section>

      {/* ================= CITY MARQUEE ================= */}
      <section className="relative z-10 overflow-hidden border-y border-white/10 bg-gray-900 py-4">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, ease: "linear", repeat: Infinity }}
          className="flex w-max items-center gap-10 whitespace-nowrap"
        >
          {[
            ...marqueeCities,
            ...marqueeCities,
            ...marqueeCities,
            ...marqueeCities,
          ].map((city, i) => (
            <span
              key={`${city}-${i}`}
              className="flex items-center gap-10 text-lg font-black uppercase tracking-widest text-white"
            >
              {city}
              <Dumbbell size={20} />
            </span>
          ))}
        </motion.div>
      </section>

      {/* ================= STATS ================= */}
      <section className="relative z-10 mx-auto mt-14 max-w-6xl px-5 md:px-10">
        <div className="grid grid-cols-1 gap-2 rounded-3xl border border-white/10 bg-gradient-to-br from-[#171717] to-[#0f0f0f] p-6 shadow-2xl sm:grid-cols-2 md:grid-cols-3 md:p-9">
          {[
            {
              label: "Total Franchises",
              value: totalFranchises,
              icon: Building2,
            },
            {
              label: "Cities Covered",
              value: locations.length,
              icon: MapPin,
            },
            {
              label: "Fitness Community",
              value: "Growing",
              icon: Users,
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="flex items-center gap-5 border-white/10 px-3 py-4 md:border-r last:border-0"
            >
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-orange-500/10 text-orange-500 ring-1 ring-orange-500/20">
                <stat.icon size={25} />
              </div>

              <div>
                <p className="text-3xl font-black">
                  {typeof stat.value === "number" ? (
                    <AnimatedNumber value={stat.value} />
                  ) : (
                    stat.value
                  )}

                  {typeof stat.value === "number" && stat.value > 0 && (
                    <span className="text-orange-500">+</span>
                  )}
                </p>

                <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= INDIA FRANCHISE MAP ================= */}
      {!loading && !error && (
        <section className="mx-auto max-w-7xl px-5 pt-20 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8"
          >
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-orange-500">
              Explore Our Network
            </p>

            <h2 className="text-3xl font-black md:text-5xl">
              FIND US ACROSS <span className="text-orange-500">INDIA.</span>
            </h2>

            <p className="mt-3 text-slate-400">
              Explore ZenGym franchise locations across India. Select a pin to
              view city details.
            </p>
          </motion.div>

          <div className="mb-5 flex flex-wrap gap-5">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span className="h-3 w-3 rounded-full bg-red-500" />
              Red Pin
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span className="h-3 w-3 rounded-full bg-green-500" />
              Green Pin
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span className="h-3 w-3 rounded-full bg-purple-500" />
              Purple Pin
            </div>
          </div>

          <FranchiseMap locations={locations} />
        </section>
      )}

      {/* ================= LOCATIONS ================= */}
      <section
        id="locations"
        className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 flex flex-col justify-between gap-7 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-orange-500">
              Find Your City
            </p>

            <h2 className="text-4xl font-black tracking-tight md:text-6xl">
              OUR{" "}
              <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                LOCATIONS.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-slate-400">
              Explore the cities where ZenGym is building a stronger and
              healthier community.
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] px-5 py-4 transition-colors focus-within:border-orange-500/60 md:max-w-sm">
            <Search size={20} className="text-orange-500" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your city..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="text-slate-500 transition-colors hover:text-white"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </motion.div>

        {!loading && !error && locations.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-bold text-white">
                {filteredLocations.length}
              </span>{" "}
              of {locations.length} cities
            </p>

            <div className="flex gap-2 rounded-full border border-white/10 bg-[#141414] p-1">
              {[
                { key: "az", label: "A – Z" },
                { key: "most", label: "Most Franchises" },
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => setSort(option.key as SortMode)}
                  className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
                    sort === option.key
                      ? "bg-orange-500 text-black"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-10 text-center">
            <p className="text-red-400">{error}</p>

            <button
              onClick={fetchLocations}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-black transition-all hover:bg-orange-400"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#141414] py-20 text-center">
            <MapPin size={35} className="mx-auto text-orange-500" />

            <h3 className="mt-5 text-xl font-bold">No locations found</h3>

            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try searching with another city name."
                : "Franchise locations will appear here soon."}
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-6 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold transition-colors hover:border-orange-500/60"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <motion.div
            layout
            className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredLocations.map((location, index) => {
                const isTop =
                  location._id === topCityId && location.franchiseCount > 1;

                const maxCount = Math.max(
                  ...locations.map((l) => l.franchiseCount),
                  1,
                );

                const percent = Math.max(
                  (location.franchiseCount / maxCount) * 100,
                  8,
                );

                return (
                  <motion.article
                    layout
                    key={location._id}
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.55,
                      delay: (index % 3) * 0.12,
                    }}
                    whileHover={{ y: -10 }}
                    className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#141414] transition-all duration-300 hover:border-orange-500/50 hover:shadow-[0_20px_60px_-20px_rgba(249,115,22,0.45)]"
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={galleryImages[index % galleryImages.length]}
                        alt={`ZenGym fitness center and modern gym interior in ${location.city}, India`}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = galleryImages[0];
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                      <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-xs font-semibold backdrop-blur-md">
                        <MapPin size={14} className="text-orange-500" />
                        ZenGym Network
                      </div>

                      {isTop && (
                        <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-black shadow-lg">
                          <Crown size={13} />
                          Top City
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
                            Available City
                          </p>

                          <h3 className="text-2xl font-black">
                            {location.city}
                          </h3>
                        </div>

                        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/10 text-orange-500 transition-all duration-300 group-hover:rotate-45 group-hover:bg-orange-500 group-hover:text-black">
                          <ArrowUpRight size={23} />
                        </div>
                      </div>

                      <div className="mt-6 border-t border-white/10 pt-5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <Dumbbell size={17} className="text-orange-500" />
                            Franchise Count
                          </div>

                          <p className="text-xl font-black text-white">
                            {location.franchiseCount}
                          </p>
                        </div>

                        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${percent}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: 0.2 }}
                            className="h-full rounded-full bg-gradient-to-r from-orange-600 to-amber-400"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* ================= WHY ZENGYM ================= */}
      <section className="mx-auto max-w-7xl px-5 pb-24 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-orange-500">
            Why ZenGym
          </p>

          <h2 className="text-4xl font-black tracking-tight md:text-5xl">
            EVERY CITY. <span className="text-orange-500">SAME STANDARD.</span>
          </h2>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((perk, index) => (
            <motion.div
              key={perk.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -6 }}
              className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#171717] to-[#0f0f0f] p-7 transition-colors hover:border-orange-500/40"
            >
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-orange-500/10 text-orange-500 ring-1 ring-orange-500/20">
                <perk.icon size={26} />
              </div>

              <h3 className="text-lg font-black">{perk.title}</h3>

              <p className="mt-2 text-sm leading-7 text-slate-400">
                {perk.text}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= BOTTOM CTA ================= */}
      <section className="px-5 pb-24 md:px-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-500 to-gray-900 px-7 py-10 text-center text-black md:px-16 md:py-20"
        >
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full border-[40px] border-black/5" />
          <div className="absolute -bottom-36 -left-20 h-72 w-72 rounded-full border-[40px] border-black/5" />

          <div className="relative">
            <p className="text-xs font-black uppercase tracking-[0.3em]">
              Be Part of the Movement
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-2xl font-black leading-tight md:text-3xl">
              YOUR CITY. YOUR FITNESS. YOUR ZENGYM.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-black/70 md:text-base">
              Together, let's create a stronger fitness community and make
              healthier lifestyles accessible to everyone.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-black px-8 py-4 text-sm font-bold text-white transition-all hover:scale-105"
              >
                Become a Member
                <ArrowUpRight size={18} />
              </Link>
              <Link
                href="/about"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-black/80 underline underline-offset-4 transition-colors hover:text-black"
              >
                Learn More About ZenGym
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-white/10 px-5 py-8 text-center text-xs text-slate-500">
        © {currentYear ?? ""} ZenGym. All rights reserved.
      </footer>

      {/* ================= BACK TO TOP ================= */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full bg-gray-900 text-white shadow-[0_0_30px_-5px_rgba(249,115,22,0.8)] transition-transform hover:scale-110"
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </main>
  );
}
