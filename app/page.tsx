"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Play,
  Dumbbell,
  Zap,
  Target,
  HeartPulse,
  Flame,
  Activity,
  Users,
  Trophy,
  MoveUpRight,
  ChevronDown,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Navbar from "@/components/layout/Navbar";
import cloudinaryImages from "@/lib/cloudinary-images";
import ZenAIChat from "@/components/ai/ZenAIChat";

gsap.registerPlugin(ScrollTrigger);

const programs = [
  {
    title: "Strength Training",
    subtitle: "BUILD YOUR POWER",
    text: "Build muscle, develop power and become stronger.",
    image: cloudinaryImages.home.workout,
    Icon: Dumbbell,
    number: "01",
  },
  {
    title: "HIIT Training",
    subtitle: "PUSH YOUR LIMITS",
    text: "High intensity workouts for maximum results.",
    image: cloudinaryImages.home.cardio,
    Icon: HeartPulse,
    number: "02",
  },
  {
    title: "Boxing",
    subtitle: "FIGHT YOUR LIMITS",
    text: "Improve stamina, speed and confidence.",
    image: cloudinaryImages.home.groupTraining,
    Icon: Flame,
    number: "03",
  },
  {
    title: "CrossFit",
    subtitle: "BECOME STRONGER",
    text: "Challenge your limits with functional training.",
    image: cloudinaryImages.home.personalTraining,
    Icon: Activity,
    number: "04",
  },
];

const gallery = [
  cloudinaryImages.home.galleryYoga,
  cloudinaryImages.home.galleryFitness,
  cloudinaryImages.home.galleryTraining,
  cloudinaryImages.home.galleryWorkout,
];

const features = [
  {
    title: "Expert Coaching",
    text: "Train with experienced fitness professionals who help you reach your goals.",
    Icon: Dumbbell,
    number: "01",
  },
  {
    title: "Personal Goals",
    text: "Follow a focused fitness journey designed around your progress.",
    Icon: Target,
    number: "02",
  },
  {
    title: "Real Results",
    text: "Build a stronger body and a healthier lifestyle every day.",
    Icon: Zap,
    number: "03",
  },
];

const words = [
  "STRENGTH",
  "DISCIPLINE",
  "POWER",
  "FOCUS",
  "ENDURANCE",
  "RESULTS",
];

export default function Home() {
  const pageRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-label",
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.2 },
      );

      gsap.fromTo(
        ".hero-title span",
        { opacity: 0, y: 90, rotateX: -35 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 1,
          stagger: 0.15,
          ease: "power4.out",
          delay: 0.35,
        },
      );

      gsap.fromTo(
        ".hero-description, .hero-actions",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.2,
          delay: 0.8,
        },
      );

      gsap.fromTo(
        ".hero-image",
        { scale: 1.15 },
        {
          scale: 1,
          duration: 2,
          ease: "power3.out",
        },
      );

      if (heroImageRef.current && heroRef.current) {
        gsap.to(heroImageRef.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 55 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((section) => {
        const children = section.querySelectorAll("[data-stagger-item]");

        gsap.fromTo(
          children,
          { opacity: 0, y: 45 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.14,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          },
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={pageRef}
      className="min-h-screen overflow-hidden bg-[#090909] text-white selection:bg-orange-500 selection:text-black"
    >
      <Navbar />

      {/* HERO SECTION */}

      <section
        ref={heroRef}
        className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-[#090909] px-5 pb-20 pt-28 sm:px-10 lg:min-h-[95svh] lg:px-16"
      >
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <img
            ref={heroImageRef}
            src={cloudinaryImages.home.image}
            alt="Athlete training at ZenGym gym to build strength and fitness"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="hero-image h-full w-full scale-105 object-cover object-center"
          />
        </div>

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/75 to-black/15" />

        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090909] via-transparent to-black/20" />

        <div className="absolute right-[8%] top-1/2 -z-10 hidden h-[420px] w-[420px] -translate-y-1/2 rounded-full border border-white/10 lg:block" />

        <div className="mx-auto w-full max-w-[1450px]">
          <div className="max-w-4xl">
            <div className="hero-label mb-8 inline-flex items-center gap-3 rounded-full border border-orange-400/40 bg-black/40 px-5 py-3 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
              <span className="text-[10px] font-bold uppercase tracking-[4px] text-orange-400 sm:text-xs">
                Welcome to the new era of fitness
              </span>
            </div>

            <h1 className="hero-title text-[clamp(2.8rem,6vw,6rem)] font-black uppercase leading-[0.95] tracking-[-0.065em]">
              <span className="block">Build Your</span>
              <span className="mt-2 block text-orange-500">Stronger</span>
              <span className="mt-2 block">Self.</span>
            </h1>

            <p className="hero-description mt-9 max-w-xl text-sm leading-8 text-zinc-300 sm:text-base lg:text-lg">
              Train with purpose. Push beyond limits. Build a stronger body and
              a sharper mindset with ZenGym. Your transformation starts with one
              decision.
            </p>

            <div className="hero-actions mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="group inline-flex items-center gap-4 rounded-lg bg-orange-500 px-7 py-4 text-sm font-black uppercase tracking-wider text-black transition-all duration-300 hover:-translate-y-1 hover:bg-orange-400 hover:shadow-[0_15px_45px_rgba(249,115,22,0.3)] sm:px-9"
              >
                Start Your Journey
                <ArrowRight
                  size={19}
                  className="transition-transform duration-300 group-hover:translate-x-2"
                />
              </Link>

              <Link
                href="/about"
                className="group inline-flex items-center gap-3 rounded-lg border border-white/35 bg-white/5 px-7 py-4 text-sm font-bold uppercase tracking-wider backdrop-blur-sm transition-all duration-300 hover:border-orange-400 hover:text-orange-400 sm:px-9"
              >
                <Play size={17} />
                Explore ZenGym
              </Link>
            </div>

            <div className="mt-16 flex flex-wrap gap-10 border-t border-white/15 pt-7">
              <div>
                <p className="text-3xl font-black sm:text-4xl">01</p>
                <p className="mt-1 text-[10px] uppercase tracking-[3px] text-zinc-400">
                  Your Beginning
                </p>
              </div>

              <div>
                <p className="text-3xl font-black sm:text-4xl">100%</p>
                <p className="mt-1 text-[10px] uppercase tracking-[3px] text-zinc-400">
                  Your Commitment
                </p>
              </div>

              <div>
                <p className="text-3xl font-black sm:text-4xl">ZEN</p>
                <p className="mt-1 text-[10px] uppercase tracking-[3px] text-zinc-400">
                  Your Transformation
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-[10px] font-bold uppercase tracking-[4px] text-zinc-400 md:flex">
          Scroll to explore
          <ChevronDown size={17} className="animate-bounce text-orange-500" />
        </div>
      </section>

      {/* FITNESS STRIP */}

      <section className="overflow-hidden border-y border-white/10 bg-[#111111] py-6">
        <div className="fitness-marquee flex w-max">
          {[...words, ...words, ...words, ...words].map((word, index) => (
            <div
              key={`${word}-${index}`}
              className="flex items-center gap-9 px-7"
            >
              <span className="text-xl font-black tracking-[3px] text-white sm:text-2xl">
                {word}
              </span>
              <Flame className="text-orange-500" size={22} />
            </div>
          ))}
        </div>
      </section>

      <style jsx>{`
        @keyframes fitnessMarquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        .fitness-marquee {
          animation: fitnessMarquee 32s linear infinite;
        }

        .fitness-marquee:hover {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .fitness-marquee {
            animation: none;
          }
        }
      `}</style>

      {/* AI CHAT */}

      <div className="bg-[#090909]">
        <ZenAIChat />
      </div>

      {/* PROGRAMS */}

      <section className="px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-[1450px]">
          <div
            data-reveal
            className="mb-14 flex flex-col justify-between gap-7 lg:flex-row lg:items-end"
          >
            <div className="max-w-3xl">
              <p className="mb-5 flex items-center gap-3 text-xs font-black uppercase tracking-[4px] text-orange-500">
                <span className="h-px w-10 bg-orange-500" />
                Training Programs
              </p>

              <h2 className="text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
                Choose Your
                <span className="block text-zinc-500">Training.</span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-zinc-400">
              Every fitness journey is different. Find the right training
              program and start building your strongest self.
            </p>
          </div>

          <div
            data-stagger
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {programs.map(({ title, subtitle, text, image, Icon, number }) => (
              <motion.article
                key={title}
                data-stagger-item
                whileHover={{ y: -10 }}
                transition={{ duration: 0.35 }}
                className="group relative h-[430px] overflow-hidden rounded-xl border border-white/10 bg-[#171717]"
              >
                <img
                  src={image}
                  alt={`${title} fitness training program at ZenGym`}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/5" />

                <div className="absolute left-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-xs font-bold backdrop-blur">
                  {number}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <Icon size={32} className="mb-5 text-orange-500" />

                  <p className="mb-2 text-[10px] font-bold tracking-[3px] text-orange-400">
                    {subtitle}
                  </p>

                  <h3 className="text-2xl font-black uppercase leading-tight">
                    {title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-zinc-300">{text}</p>

                  <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
                    <span className="text-[10px] font-bold uppercase tracking-[3px]">
                      Explore Program
                    </span>
                    <MoveUpRight
                      size={19}
                      className="text-orange-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* WORKOUT VIDEO */}

      <section className="px-5 pb-24 sm:px-10 lg:px-16 lg:pb-32">
        <div className="mx-auto max-w-[1450px]">
          <div data-reveal className="mb-12">
            <p className="mb-5 flex items-center gap-3 text-xs font-black uppercase tracking-[4px] text-orange-500">
              <span className="h-px w-10 bg-orange-500" />
              Experience ZenGym
            </p>

            <h2 className="text-4xl font-black uppercase sm:text-6xl lg:text-7xl">
              Feel The
              <span className="text-zinc-500"> Energy.</span>
            </h2>
          </div>

          <motion.div
            data-reveal
            whileHover={{ scale: 1.005 }}
            className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-black"
          >
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="h-[320px] w-full object-cover sm:h-[450px] lg:h-[600px]"
            >
              <source src="/videos/unisexGym.webm" type="video/webm" />
            </video>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/10" />

            <div className="pointer-events-none absolute bottom-8 left-7 sm:bottom-12 sm:left-12">
              <p className="text-xs font-black uppercase tracking-[4px] text-orange-400">
                No Excuses. Just Results.
              </p>

              <h3 className="mt-4 text-3xl font-black uppercase sm:text-5xl lg:text-7xl">
                Push Beyond
                <span className="block text-orange-500">Limits.</span>
              </h3>
            </div>
          </motion.div>
        </div>
      </section>

      {/* GALLERY */}

      <section className="bg-[#101010] px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-[1450px]">
          <div data-reveal className="mb-14">
            <p className="mb-5 flex items-center gap-3 text-xs font-black uppercase tracking-[4px] text-orange-500">
              <span className="h-px w-10 bg-orange-500" />
              Our Gallery
            </p>

            <h2 className="text-4xl font-black uppercase sm:text-6xl lg:text-7xl">
              Inside
              <span className="text-zinc-500"> ZenGym.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-400">
              A place where hard work meets determination and every day brings
              new possibilities.
            </p>
          </div>

          <div
            data-stagger
            className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
          >
            {gallery.map((src, index) => (
              <motion.div
                key={src}
                data-stagger-item
                whileHover={{ y: -8 }}
                className={`group relative overflow-hidden rounded-xl border border-white/10 ${
                  index === 1 || index === 2
                    ? "h-56 sm:h-80 lg:mt-12"
                    : "h-56 sm:h-80"
                }`}
              >
                <img
                  src={src}
                  alt={
                    [
                      "Yoga and flexibility training at ZenGym",
                      "Gym fitness and strength training at ZenGym",
                      "Personal fitness training at ZenGym",
                      "Workout equipment and exercise training at ZenGym",
                    ][index]
                  }
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/0" />

                <span className="absolute bottom-5 left-5 text-xs font-black uppercase tracking-[3px] text-white">
                  0{index + 1}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}

      <section className="px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-[1450px]">
          <div data-reveal className="mb-14 max-w-3xl">
            <p className="mb-5 flex items-center gap-3 text-xs font-black uppercase tracking-[4px] text-orange-500">
              <span className="h-px w-10 bg-orange-500" />
              Why Choose Us
            </p>

            <h2 className="text-4xl font-black uppercase sm:text-6xl lg:text-7xl">
              More Than
              <span className="block text-zinc-500">Just A Gym.</span>
            </h2>
          </div>

          <div data-stagger className="grid gap-5 md:grid-cols-3">
            {features.map(({ title, text, Icon, number }) => (
              <motion.div
                key={title}
                data-stagger-item
                whileHover={{ y: -8 }}
                className="group rounded-xl border border-white/10 bg-[#121212] p-8 transition-colors duration-300 hover:border-orange-500/50 sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-600">
                    {number}
                  </span>

                  <Icon
                    size={32}
                    className="text-orange-500 transition-transform duration-300 group-hover:scale-110"
                  />
                </div>

                <h3 className="mt-12 text-2xl font-black uppercase">{title}</h3>

                <p className="mt-4 text-sm leading-7 text-zinc-400">{text}</p>

                <div className="mt-8 h-px w-full bg-white/10 transition-colors group-hover:bg-orange-500/70" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}

      <section className="border-y border-white/10 bg-[#111111] px-5 py-20 sm:px-10 lg:px-16">
        <div
          data-stagger
          className="mx-auto grid max-w-[1450px] gap-12 sm:grid-cols-3"
        >
          <div data-stagger-item className="text-center">
            <Users className="mx-auto mb-5 text-orange-500" size={32} />
            <h3 className="text-5xl font-black sm:text-6xl">500+</h3>
            <p className="mt-3 text-xs font-bold uppercase tracking-[3px] text-zinc-500">
              Fitness Enthusiasts
            </p>
          </div>

          <div data-stagger-item className="text-center">
            <Trophy className="mx-auto mb-5 text-orange-500" size={32} />
            <h3 className="text-5xl font-black sm:text-6xl">15+</h3>
            <p className="mt-3 text-xs font-bold uppercase tracking-[3px] text-zinc-500">
              Expert Trainers
            </p>
          </div>

          <div data-stagger-item className="text-center">
            <Activity className="mx-auto mb-5 text-orange-500" size={32} />
            <h3 className="text-5xl font-black sm:text-6xl">24/7</h3>
            <p className="mt-3 text-xs font-bold uppercase tracking-[3px] text-zinc-500">
              Fitness Access
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}

      <section className="relative isolate overflow-hidden px-5 py-28 text-center sm:px-10 lg:py-40">
        <img
          src={cloudinaryImages.home.hero}
          alt="ZenGym gym workout environment and fitness training"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />

        <div className="absolute inset-0 -z-10 bg-black/80" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/60 via-transparent to-black/60" />

        <div data-reveal className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center justify-center gap-2 text-orange-400">
            <Star size={15} fill="currentColor" />
            <p className="text-xs font-black uppercase tracking-[4px]">
              Your Fitness Journey Starts Here
            </p>
            <Star size={15} fill="currentColor" />
          </div>

          <h2 className="text-5xl font-black uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            Your Time Is
            <span className="mt-3 block text-orange-500">Now.</span>
          </h2>

          <p className="mx-auto mt-8 max-w-xl text-sm leading-8 text-zinc-300 sm:text-base">
            Stop waiting for the perfect moment. Start today and become the
            strongest version of yourself.
          </p>

          <Link
            href="/signup"
            className="group mt-10 inline-flex items-center gap-4 rounded-lg bg-orange-500 px-9 py-5 text-sm font-black uppercase tracking-wider text-black transition-all duration-300 hover:-translate-y-1 hover:bg-orange-400 hover:shadow-[0_15px_45px_rgba(249,115,22,0.3)]"
          >
            Join ZenGym
            <ArrowRight
              size={20}
              className="transition-transform group-hover:translate-x-2"
            />
          </Link>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 bg-[#090909] px-5 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1450px] flex-col items-center justify-between gap-7 md:flex-row">
          <Link href="/" className="text-3xl font-black tracking-tight">
            ZEN<span className="text-orange-400">GYM.</span>
          </Link>

          <p className="text-center text-xs uppercase tracking-[2px] text-zinc-500">
            Train Hard. Stay Strong. Live Better.
          </p>

          <p className="text-xs text-zinc-600">
            © 2026 ZenGym. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
