"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import cloudinaryImages from "@/lib/cloudinary-images";

const PROGRAMS = [
  {
    title: "Strength & Powerlifting",
    text: "Barbell basics se heavy PRs tak, coach ke saath.",
    img: cloudinaryImages.programs.strength,
    tall: true,
  },
  {
    title: "HIIT & Conditioning",
    text: "30 minute, full-body, no dull moment.",
    img: cloudinaryImages.programs.hiit,
  },
  {
    title: "Boxing",
    text: "Bag work, pads aur footwork.",
    img: cloudinaryImages.programs.boxing,
  },
  {
    title: "CrossFit",
    text: "Daily WOD, scalable for every level.",
    img: cloudinaryImages.programs.crossfit,
  },
  {
    title: "Yoga & Mobility",
    text: "Recovery, flexibility, calm mind.",
    img: cloudinaryImages.programs.yoga,
  },
];

const TRAINERS = [
  {
    name: "Rohit Sharma",
    role: "Head Coach, Strength",
    img: cloudinaryImages.trainers.trainer1,
  },
  {
    name: "Ananya Verma",
    role: "HIIT & Nutrition",
    img: cloudinaryImages.trainers.trainer2,
  },
  {
    name: "Karan Singh",
    role: "Boxing & MMA",
    img: cloudinaryImages.trainers.trainer3,
  },
  {
    name: "Meera Joshi",
    role: "Yoga & Mobility",
    img: cloudinaryImages.trainers.trainer4,
  },
];

const PLANS = [
  {
    name: "Starter",
    price: "999",
    per: "/month",
    feats: ["Gym floor access", "Locker room", "1 fitness assessment"],
  },
  {
    name: "Pro",
    price: "1,999",
    per: "/month",
    popular: true,
    feats: [
      "24/7 access",
      "All group classes",
      "Custom workout & diet plan",
      "Progress dashboard",
    ],
  },
  {
    name: "Elite",
    price: "3,999",
    per: "/month",
    feats: [
      "Everything in Pro",
      "Personal trainer, 12 sessions",
      "Body composition scans",
      "Guest passes",
    ],
  },
];

const REVIEWS = [
  {
    q: "3 mahine mein 11 kg kam kiya. Trainers sach mein dhyan dete hain.",
    n: "Aman Gupta",
    t: "Member since 2024",
  },
  {
    q: "24/7 access meri night shift ke liye perfect hai. Equipment top class.",
    n: "Priya Mehta",
    t: "Member since 2023",
  },
  {
    q: "Boxing classes ne meri confidence hi badal di.",
    n: "Vikram Rathore",
    t: "Member since 2025",
  },
];

const bgImg = (src: string) => ({
  backgroundImage: `linear-gradient(to top, rgba(7,7,10,.35), rgba(7,7,10,.05)), url("${src}")`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: {
    duration: 0.6,
    ease: [0.22, 1, 0.36, 1] as const,
  },
};

const stagger = (i: number) => ({
  ...reveal,
  transition: { ...reveal.transition, delay: i * 0.1 },
});

const Heading = ({ title, sub }: { title: string; sub: string }) => (
  <div className="mb-12 max-w-2xl">
    <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-6xl">
      {title}
    </h2>

    <p className="mt-4 text-zinc-400">{sub}</p>
  </div>
);

    export default function GymSections({ onJoin }: { onJoin?: () => void }) {
  const router = useRouter();

  const [selectedItem, setSelectedItem] = useState<{
    title: string;
    description: string;
    img: string;
    category: "Program" | "Trainer";
  } | null>(null);

  const handleJoin = onJoin ?? (() => router.push("/signup"));

  return (
    <div className="relative z-10 bg-[#07070a]">
      <Navbar />

      {/* PROGRAMS */}
      <section
        id="programs"
        className="scroll-mt-20 mx-auto max-w-7xl px-6 py-24"
      >
        <motion.div {...reveal}>
          <Heading
            title="Train your way"
            sub="Har goal ke liye ek program. Pehla class free try karo."
          />
        </motion.div>

        <div className="grid auto-rows-[260px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMS.map((p, i) => (
           <motion.article
  key={p.title}
  onClick={() =>
    setSelectedItem({
      title: p.title,
      description: p.text,
      img: p.img,
      category: "Program",
    })
  }
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedItem({
        title: p.title,
        description: p.text,
        img: p.img,
        category: "Program",
      });
    }
  }}
  className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-zinc-900 ${
    p.tall ? "row-span-2" : ""
  }`}
>
              <img
                src={p.img}
                alt={`${p.title} fitness training program at ZenGym`}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#07070a]/35 to-[#07070a]/5 pointer-events-none" />

              <div className="absolute inset-x-0 bottom-0 p-6">
                <h3 className="text-2xl font-black uppercase">{p.title}</h3>

                <p className="mt-1 max-w-xs text-sm text-zinc-300">{p.text}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* TRAINERS */}
      <section className="border-y border-white/10 bg-white/[0.02] py-24">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div {...reveal}>
            <Heading
              title="Meet your coaches"
              sub="Certified, experienced, aur aapke result ke liye accountable."
            />
          </motion.div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {TRAINERS.map((t, i) => (
              <motion.div
  key={t.name}
  {...stagger(i)}
  className="group cursor-pointer"
  role="button"
  tabIndex={0}
  onClick={() =>
    setSelectedItem({
      title: t.name,
      description: t.role,
      img: t.img,
      category: "Trainer",
    })
  }
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedItem({
        title: t.name,
        description: t.role,
        img: t.img,
        category: "Trainer",
      });
    }
  }}
>
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-zinc-900">
                  <div
                    className="absolute inset-0 bg-cover bg-center grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                    role="img"
                    aria-label={`${t.name} - ${t.role} at ZenGym`}
                    style={bgImg(t.img)}
                  />
                </div>

                <h3 className="mt-4 text-lg font-bold">{t.name}</h3>

                <p className="text-sm text-[var(--accent)]">{t.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section
        id="pricing"
        className="scroll-mt-20 mx-auto max-w-7xl px-6 py-24"
      >
        <motion.div {...reveal}>
          <Heading
            title="Simple pricing"
            sub="Koi hidden fees nahi. Kabhi bhi cancel karo."
          />
        </motion.div>

        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <motion.div
              key={p.name}
              {...stagger(i)}
              className={`relative flex flex-col rounded-3xl p-8 ${
                p.popular
                  ? "text-[var(--on-accent)] lg:-my-4"
                  : "border border-white/10 bg-zinc-950"
              }`}
              style={
                p.popular
                  ? {
                      backgroundImage:
                        "linear-gradient(135deg, var(--accent), var(--accent2))",
                      boxShadow: "0 30px 80px var(--glow)",
                    }
                  : undefined
              }
            >
              {p.popular && (
                <span className="absolute right-6 top-6 rounded-full bg-black/25 px-3 py-1 text-xs font-bold">
                  Most popular
                </span>
              )}

              <h3 className="text-xl font-bold">{p.name}</h3>

              <p className="mt-6 flex items-end gap-1">
                <span className="text-5xl font-black">₹{p.price}</span>

                <span
                  className={
                    p.popular ? "pb-1 opacity-70" : "pb-1 text-zinc-500"
                  }
                >
                  {p.per}
                </span>
              </p>

              <ul className="mt-8 flex-1 space-y-3 text-sm">
                {p.feats.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span
                      className={
                        p.popular
                          ? "font-black"
                          : "font-black text-[var(--accent)]"
                      }
                    >
                      ✓
                    </span>

                    {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={handleJoin}
                className={`mt-8 rounded-xl py-3.5 text-sm font-bold uppercase tracking-wider transition ${
                  p.popular
                    ? "bg-black text-white hover:bg-zinc-900"
                    : "border border-white/15 hover:bg-[var(--soft)] hover:text-[var(--accent)]"
                }`}
              >
                Join {p.name}
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="border-y border-white/10 bg-white/[0.02] py-24">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div {...reveal}>
            <Heading
              title="Real members, real results"
              sub="Hamare members ki baat, unhi ke shabdon mein."
            />
          </motion.div>

          <div className="grid gap-5 md:grid-cols-3">
            {REVIEWS.map((r, i) => (
              <motion.figure
                key={r.n}
                {...stagger(i)}
                className="rounded-2xl border border-white/10 bg-zinc-950 p-7"
              >
                <blockquote className="text-lg leading-relaxed text-zinc-200">
                  “{r.q}”
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-full font-black text-[var(--on-accent)]"
                    style={{
                      backgroundImage:
                        "linear-gradient(135deg, var(--accent), var(--accent2))",
                    }}
                  >
                    {r.n[0]}
                  </span>

                  <span>
                    <span className="block text-sm font-bold">{r.n}</span>

                    <span className="text-xs text-zinc-500">{r.t}</span>
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 py-28 text-center">
        <motion.div {...reveal}>
          <h2 className="text-5xl font-black uppercase leading-none tracking-tight sm:text-7xl">
            Aaj hi shuru karo.
          </h2>

          <p className="mx-auto mt-5 max-w-md text-zinc-400">
            Pehle 7 din free. Card ki zarurat nahi.
          </p>

          <button
            type="button"
            onClick={handleJoin}
            className="mt-9 rounded-xl px-10 py-4 text-sm font-bold uppercase tracking-wider text-[var(--on-accent)]"
            style={{
              backgroundImage:
                "linear-gradient(135deg, var(--accent), var(--accent2))",
              boxShadow: "0 10px 40px var(--glow)",
            }}
          >
            Claim free week
          </button>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-10 text-sm text-zinc-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="font-black text-white">
            ZEN<span className="text-[var(--accent)]">GYM</span>
          </span>

          <span>Udaipur, Rajasthan · Open 24/7</span>

          <span>© 2026 ZenGym. All rights reserved.</span>
        </div>
      </footer>
            {/* IMAGE DETAILS MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="details-title"
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-3xl border border-white/10 bg-[#111114] shadow-2xl"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close details"
                className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-[var(--accent)]"
              >
                <X size={22} />
              </button>

              <img
                src={selectedItem.img}
                alt={selectedItem.title}
                className="h-52 w-full object-cover sm:h-64"
              />

              <div className="p-7 sm:p-9">
                <span className="text-sm font-bold uppercase tracking-[3px] text-[var(--accent)]">
                  {selectedItem.category}
                </span>

                <h2
                  id="details-title"
                  className="mt-3 text-3xl font-black uppercase text-white sm:text-4xl"
                >
                  {selectedItem.title}
                </h2>

                <p className="mt-4 leading-7 text-zinc-400">
                  {selectedItem.description}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="mt-7 rounded-xl px-7 py-3 font-bold uppercase tracking-wider text-[var(--on-accent)] transition hover:scale-105"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, var(--accent), var(--accent2))",
                  }}
                >
                  Close Details
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
