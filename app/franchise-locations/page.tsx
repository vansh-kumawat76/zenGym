
"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  MapPin,
  Building2,
  Search,
  ArrowUpRight,
  Dumbbell,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import api from "@/lib/axios";

type FranchiseLocation = {
  _id: string;
  city: string;
  franchiseCount: number;
};

const galleryImages = [
  "https://vorzagym.pl/images/about.webp",
  "https://www.elitefitnessbd.com/assets/images/gym-interior.png",
  "https://images.ctfassets.net/iwhmgf6ws413/3pXxCYmxz1w4I4A11VPM01/2fe07a5f49ab021d8671612c1c176d7a/clubs-amsterdam-beethovenstraat-image-slider-01-tablet.webp",
];

export default function FranchiseLocationsPage() {
  const [locations, setLocations] = useState<FranchiseLocation[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/api/public/franchise-locations"
        );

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

    fetchLocations();
  }, []);

  const filteredLocations = useMemo(() => {
    return locations.filter((location) =>
      location.city.toLowerCase().includes(search.toLowerCase())
    );
  }, [locations, search]);

  const totalFranchises = locations.reduce(
    (total, location) => total + location.franchiseCount,
    0
  );

  return (
    <main className="min-h-screen overflow-hidden bg-[#090909] text-white">

      {/* HERO SECTION */}
      <section className="relative flex min-h-[620px] items-center overflow-hidden">

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${galleryImages[0]}")`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-black/20" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-28 md:px-10">

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
              <Sparkles size={14} />
              ZenGym Nationwide Network
            </div>

            <h1 className="text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl md:text-8xl">
              STRONGER
              <br />
              <span className="text-orange-500">TOGETHER.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              Discover the growing ZenGym network and find fitness
              opportunities across cities. Your fitness journey
              starts closer than you think.
            </p>

            <a
              href="#locations"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-orange-500 px-7 py-4 text-sm font-bold text-black transition-all hover:scale-105 hover:bg-orange-400"
            >
              Explore Locations
              <ArrowUpRight size={19} />
            </a>
          </motion.div>

        </div>

        <div className="absolute bottom-10 right-10 hidden text-right md:block">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-400">
            Train · Track · Grow
          </p>
          <p className="mt-2 text-sm text-white/50">
            Built for every fitness journey.
          </p>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-5 md:px-10">

        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-white/10 bg-[#151515] p-6 shadow-2xl sm:grid-cols-2 md:grid-cols-3 md:p-9">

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
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-orange-500/10 text-orange-500">
                <stat.icon size={25} />
              </div>

              <div>
                <p className="text-3xl font-black">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          ))}

        </div>
      </section>

      {/* LOCATIONS SECTION */}
      <section
        id="locations"
        className="mx-auto max-w-7xl px-5 py-24 md:px-10"
      >

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 flex flex-col justify-between gap-7 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-orange-500">
              Find Your City
            </p>

            <h2 className="text-4xl font-black tracking-tight md:text-6xl">
              OUR <span className="text-orange-500">LOCATIONS.</span>
            </h2>

            <p className="mt-4 max-w-xl text-slate-400">
              Explore the cities where ZenGym is building a
              stronger and healthier community.
            </p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#151515] px-5 py-4 md:max-w-sm">
            <Search size={20} className="text-orange-500" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your city..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </motion.div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 text-orange-500">
            <RefreshCw className="animate-spin" />
            <span className="text-sm font-semibold">
              Loading locations...
            </span>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-10 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-black"
            >
              Try Again
            </button>
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#151515] py-20 text-center">
            <MapPin size={35} className="mx-auto text-orange-500" />
            <h3 className="mt-5 text-xl font-bold">
              No locations found
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try searching with another city name."
                : "Franchise locations will appear here soon."}
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {filteredLocations.map((location, index) => (
              <motion.article
                key={location._id}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: (index % 3) * 0.12,
                }}
                whileHover={{ y: -9 }}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-[#151515] transition-colors hover:border-orange-500/40"
              >

                <div className="relative h-64 overflow-hidden">
                  <img
                    src={galleryImages[index % galleryImages.length]}
                    alt={`Modern gym interior in ${location.city}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />

                  <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-xs font-semibold backdrop-blur-md">
                    <MapPin size={14} className="text-orange-500" />
                    ZenGym Network
                  </div>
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

                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/10 text-orange-500 transition-colors group-hover:bg-orange-500 group-hover:text-black">
                      <ArrowUpRight size={23} />
                    </div>

                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Dumbbell size={17} className="text-orange-500" />
                      Franchise Count
                    </div>

                    <p className="text-xl font-black text-white">
                      {location.franchiseCount}
                    </p>
                  </div>
                </div>

              </motion.article>
            ))}

          </div>
        )}

      </section>

      {/* BOTTOM CTA */}
      <section className="px-5 pb-24 md:px-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-orange-500 px-7 py-16 text-center text-black md:px-16"
        >
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full border-[40px] border-black/5" />
          <div className="absolute -bottom-36 -left-20 h-72 w-72 rounded-full border-[40px] border-black/5" />

          <div className="relative">
            <p className="text-xs font-black uppercase tracking-[0.3em]">
              Be Part of the Movement
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-black md:text-6xl">
              YOUR CITY. YOUR FITNESS. YOUR ZENGYM.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-black/70 md:text-base">
              Together, let's create a stronger fitness community
              and make healthier lifestyles accessible to everyone.
            </p>
          </div>
        </motion.div>
      </section>

    </main>
  );
}
