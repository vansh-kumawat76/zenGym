
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Clock,
  Dumbbell,
  Flame,
  Loader2,
  Users,
  Zap,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";

import Navbar from "@/components/layout/Navbar";
import api from "@/lib/axios";
import cloudinaryImages from "@/lib/cloudinary-images";

type Trainer = {
  _id: string;
  name: string;
  specialization: string;
  experience: number;
  availability: "Available" | "Unavailable";
  status: "Active" | "Inactive";
};

const trainerImages = [
  cloudinaryImages.trainers.trainer1,
  cloudinaryImages.trainers.trainer2,
  cloudinaryImages.trainers.trainer3,
  cloudinaryImages.trainers.trainer4,
];

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await api.get("/api/trainers/public");

      if (response.data.success) {
        setTrainers(response.data.data || []);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Failed to fetch trainers:", err);
      setError(true);
      toast.error("Unable to load trainers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden pt-24">
        <div className="absolute inset-0">
          <Image
            src={cloudinaryImages.home.hero}
            alt="Professional gym training and fitness coaching at ZenGym"
            fill
            priority
            unoptimized
            className="object-cover object-center opacity-40"
            sizes="100vw"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/30" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-6 py-24 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <span className="mb-6 inline-flex items-center gap-2 border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.25em] text-orange-500">
              <Flame size={15} />
              Meet Our Experts
            </span>

            <h1 className="text-5xl font-black uppercase leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
              TRAIN WITH
              <span className="block text-orange-500">THE BEST.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-300 sm:text-lg">
              Great results start with great guidance. Meet our passionate
              fitness professionals who are ready to help you become stronger,
              healthier and better every day.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#our-trainers"
                className="inline-flex items-center gap-3 bg-orange-500 px-7 py-4 text-sm font-bold uppercase tracking-wider text-black transition hover:bg-orange-400"
              >
                Meet Our Trainers
                <ArrowRight size={18} />
              </a>

              <Link
                href="/membership"
                className="inline-flex items-center gap-3 border border-white/30 px-7 py-4 text-sm font-bold uppercase tracking-wider transition hover:border-orange-500 hover:text-orange-500"
              >
                Join ZenGym
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* INTRO SECTION */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
              More Than Trainers
            </span>

            <h2 className="mt-5 text-4xl font-black uppercase leading-tight sm:text-5xl">
              YOUR GOALS.
              <span className="block text-orange-500">OUR GUIDANCE.</span>
            </h2>

            <p className="mt-6 max-w-xl leading-8 text-gray-400">
              Our trainers bring knowledge, motivation and dedication to every
              session. Whether you are starting your fitness journey or
              improving your performance, we are here to guide you.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Award, title: "Expert Guidance" },
              { icon: Users, title: "Personal Support" },
              { icon: Dumbbell, title: "Smart Training" },
              { icon: Zap, title: "Real Results" },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="border border-white/10 bg-[#111] p-6 transition hover:border-orange-500/50"
              >
                <item.icon className="mb-5 text-orange-500" size={30} />
                <h3 className="font-bold uppercase tracking-wide">
                  {item.title}
                </h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TRAINERS SECTION */}
      <section
        id="our-trainers"
        className="bg-[#101010] px-6 py-24 lg:px-12"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
                The ZenGym Team
              </span>

              <h2 className="mt-4 text-4xl font-black uppercase sm:text-5xl">
                MEET YOUR <span className="text-orange-500">TRAINERS.</span>
              </h2>

              <p className="mt-4 max-w-xl text-gray-400">
                Discover the professionals who will help you reach your
                fitness goals.
              </p>
            </div>

            {!loading && (
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <Users className="text-orange-500" size={20} />
                {trainers.length} Active Trainers
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-orange-500" size={42} />
              <p className="text-sm uppercase tracking-widest text-gray-400">
                Loading Trainers...
              </p>
            </div>
          ) : error ? (
            <div className="border border-white/10 bg-[#151515] px-6 py-20 text-center">
              <Users className="mx-auto mb-5 text-orange-500" size={42} />

              <h3 className="text-2xl font-bold uppercase">
                Something Went Wrong
              </h3>

              <p className="mt-3 text-gray-400">
                We could not load our trainers at the moment.
              </p>

              <button
                onClick={fetchTrainers}
                className="mt-7 inline-flex items-center gap-2 bg-orange-500 px-6 py-3 text-sm font-bold uppercase text-black transition hover:bg-orange-400"
              >
                <RefreshCw size={17} />
                Try Again
              </button>
            </div>
          ) : trainers.length === 0 ? (
            <div className="border border-white/10 bg-[#151515] px-6 py-20 text-center">
              <Users className="mx-auto mb-5 text-orange-500" size={42} />

              <h3 className="text-2xl font-bold uppercase">
                Trainers Coming Soon
              </h3>

              <p className="mt-3 text-gray-400">
                Our expert trainers will be available here soon.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {trainers.map((trainer, index) => (
                <motion.article
                  key={trainer._id}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group overflow-hidden border border-white/10 bg-[#080808] transition duration-300 hover:-translate-y-2 hover:border-orange-500/60"
                >
                  <div className="relative h-[330px] overflow-hidden bg-[#191919]">
                    <Image
                      src={trainerImages[index % trainerImages.length]}
                     alt={`${trainer.name} - ${trainer.specialization} fitness trainer at ZenGym`}
                      fill
                      unoptimized
                      className="object-cover object-top transition duration-700 group-hover:scale-110"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

                    <span
                      className={`absolute right-4 top-4 px-3 py-2 text-[10px] font-bold uppercase tracking-wider ${
                        trainer.availability === "Available"
                          ? "bg-orange-500 text-black"
                          : "bg-gray-800 text-white"
                      }`}
                    >
                      {trainer.availability || "Contact Us"}
                    </span>

                    <div className="absolute bottom-5 left-5">
                      <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
                        Trainer {String(index + 1).padStart(2, "0")}
                      </span>

                      <h3 className="mt-2 text-2xl font-black uppercase">
                        {trainer.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-6">
                    <p className="min-h-[44px] text-sm font-semibold uppercase tracking-wide text-orange-500">
                      {trainer.specialization}
                    </p>

                    <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5 text-sm text-gray-400">
                      <Clock size={17} className="text-orange-500" />

                      <span>
                        {trainer.experience}{" "}
                        {trainer.experience === 1 ? "Year" : "Years"} Experience
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-gray-500">
                      <span>ZenGym Professional</span>

                      <Dumbbell
                        size={19}
                        className="text-orange-500 transition group-hover:rotate-12"
                      />
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="relative overflow-hidden px-6 py-28 lg:px-12">
        <div className="absolute inset-0">
          <Image
            src={cloudinaryImages.home.image}
           alt="Gym workout environment and fitness training equipment at ZenGym"
            fill
            unoptimized
            className="object-cover opacity-25"
            sizes="100vw"
          />

          <div className="absolute inset-0 bg-black/75" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
            Your Fitness Journey Starts Here
          </span>

          <h2 className="mt-6 text-4xl font-black uppercase leading-tight sm:text-6xl">
            READY TO GET
            <span className="block text-orange-500">STRONGER?</span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-gray-300">
            Get expert guidance, train with purpose and take the next step
            towards your best self.
          </p>

          <Link
            href="/membership"
            className="mt-9 inline-flex items-center gap-3 bg-orange-500 px-9 py-4 text-sm font-black uppercase tracking-widest text-black transition hover:bg-orange-400"
          >
            Explore Memberships
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-black px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row">
          <p className="text-sm font-black uppercase tracking-widest">
            Zen<span className="text-orange-500">Gym</span>
          </p>

          <p className="text-xs text-gray-500">
            © 2026 ZenGym. All rights reserved.
          </p>

          <Link
            href="/"
            className="text-sm text-gray-400 transition hover:text-orange-500"
          >
            Back to Home
          </Link>
        </div>
      </footer>
    </main>
  );
}
