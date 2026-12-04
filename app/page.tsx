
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
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";

const programs = [
  {
    title: "Strength Training",
    text: "Build muscle, develop power and become stronger.",
    image: "/images/home/workout.jpg",
    Icon: Dumbbell,
  },
  {
    title: "HIIT Training",
    text: "High intensity workouts for maximum results.",
    image: "/images/home/cardio.jpg",
    Icon: HeartPulse,
  },
  {
    title: "Boxing",
    text: "Improve stamina, speed and confidence.",
    image: "/images/home/group-training.jpg",
    Icon: Flame,
  },
  {
    title: "CrossFit",
    text: "Challenge your limits with functional training.",
    image: "/images/home/personal-training.jpg",
    Icon: Activity,
  },
];

const gallery = [
  "/images/home/gallery-yoga.jpg",
  "/images/home/gallery-fitness.jpg",
  "/images/home/gallery-training.jpg",
  "/images/home/gallery-workout.jpg",
];

const words = [
  "Strength",
  "Discipline",
  "Power",
  "Focus",
  "Endurance",
  "Results",
];

const features = [
  {
    title: "Expert Training",
    text: "Train with experienced fitness professionals.",
    Icon: Dumbbell,
  },
  {
    title: "Clear Goals",
    text: "Track your progress and achieve your goals.",
    Icon: Target,
  },
  {
    title: "Real Results",
    text: "Build a stronger and healthier lifestyle.",
    Icon: Zap,
  },
];

const bg = (src: string) => ({
  backgroundImage: `linear-gradient(to top, rgba(7,11,9,.85), rgba(7,11,9,.05)), url("${src}")`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});

const animations = `
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(32px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slide {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-50%);
    }
  }

  .rise {
    animation: rise .9s ease-out both;
  }

  .slide {
    animation: slide 22s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .rise, .slide {
      animation: none;
    }
  }
`;

function Heading({
  tag,
  title,
  description,
}: {
  tag: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[4px] text-emerald-400">
        {tag}
      </p>

      <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">
        {title}
      </h2>

      <p className="mt-4 leading-7 text-zinc-400">
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#070B09] text-white">

      <style>{animations}</style>

      <Navbar />

      {/* HERO SECTION */}

      <section className="relative isolate flex min-h-[90vh] items-center overflow-hidden px-6 py-24 md:px-12">

        {/* Background Video */}

        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/images/home/6abs.jpg"
          className="absolute inset-0 z-0 h-full w-full object-cover"
        >
          <source src="/videos/6abs" type="video/mp4" />
        </video>

        {/* Dark Overlay */}

        <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/90 via-black/65 to-black/25" />

        <div className="absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-[#070B09] to-transparent" />

        {/* Hero Content */}

        <div className="rise relative z-20 max-w-3xl">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[3px] text-emerald-400 backdrop-blur">
            <Zap size={14} />
            Redefine Your Limits
          </div>

          <h1 className="text-5xl font-black uppercase leading-[1.05] tracking-tight sm:text-6xl md:text-8xl">
            Build Your
            <br />

            <span className="bg-gradient-to-r from-emerald-300 to-green-500 bg-clip-text text-transparent">
              Stronger
            </span>

            <br />
            Self.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-zinc-300">
            Train with purpose. Push beyond limits. Build a stronger body
            and a sharper mindset with ZenGym.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">

            <Link
              href="/signup"
              className="group flex items-center gap-3 rounded-xl bg-emerald-400 px-8 py-4 font-bold text-black shadow-lg shadow-emerald-500/20 transition hover:-translate-y-1 hover:bg-emerald-300"
            >
              Start Your Journey
              <ArrowRight
                size={19}
                className="transition group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/about"
              className="flex items-center gap-3 rounded-xl border border-white/25 bg-white/5 px-8 py-4 font-semibold backdrop-blur transition hover:border-emerald-400 hover:text-emerald-400"
            >
              <Play size={17} />
              Explore ZenGym
            </Link>

          </div>
        </div>

      </section>

      {/* MOVING FITNESS STRIP */}

      <div className="overflow-hidden border-y border-emerald-400/20 bg-[#0D1711] py-5">

        <div className="slide flex w-max">

          {[...words, ...words, ...words, ...words].map((word, i) => (
            <span
              key={i}
              className="flex items-center gap-8 pr-8 text-xl font-black uppercase tracking-wider text-white"
            >
              {word}
              <Dumbbell size={22} className="text-emerald-400" />
            </span>
          ))}

        </div>

      </div>

      {/* PROGRAMS */}

      <section className="px-6 py-24 md:px-12">

        <Heading
          tag="Our Programs"
          title="Choose Your Training"
          description="Every fitness journey is different. Find the right training program and start building your strongest self."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {programs.map(({ title, text, image, Icon }) => (

            <article
              key={title}
              className="group relative h-96 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 transition duration-500 hover:-translate-y-2 hover:border-emerald-400/50"
            >

              <div
                className="absolute inset-0 transition duration-700 group-hover:scale-110"
                style={bg(image)}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6">

                <Icon
                  className="mb-4 text-emerald-400"
                  size={32}
                />

                <h3 className="text-2xl font-black uppercase">
                  {title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-zinc-300">
                  {text}
                </p>

              </div>

            </article>

          ))}

        </div>

      </section>

      {/* WORKOUT VIDEO */}

      <section className="px-6 pb-24 md:px-12">

        <Heading
          tag="In Action"
          title="Feel The Energy"
          description="Experience the intensity, dedication and energy that makes every workout count."
        />

        <div className="relative isolate overflow-hidden rounded-3xl border border-emerald-400/20 bg-zinc-950">

          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="h-[300px] w-full object-cover md:h-[500px]"
          >
            <source src="/videos/unisexGym.mp4" type="video/mp4" />
          </video>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />

          <div className="pointer-events-none absolute bottom-8 left-8">

            <p className="text-xs font-bold uppercase tracking-[4px] text-emerald-400">
              No Excuses. Just Results.
            </p>

            <h3 className="mt-3 text-3xl font-black uppercase md:text-5xl">
              Push Beyond Limits.
            </h3>

          </div>

        </div>

      </section>

      {/* GALLERY */}

      <section className="px-6 pb-24 md:px-12">

        <Heading
          tag="Our Gallery"
          title="Inside ZenGym"
          description="A place where hard work meets determination and every day brings new possibilities."
        />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

          {gallery.map((src, index) => (

            <div
              key={src}
              className="group relative h-52 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 md:h-72"
            >

              <div
                className="absolute inset-0 transition duration-700 group-hover:scale-110"
                style={bg(src)}
              />

              <div className="absolute inset-0 bg-emerald-950/10 transition group-hover:bg-transparent" />

            </div>

          ))}

        </div>

      </section>

      {/* FEATURES */}

      <section className="grid grid-cols-1 gap-5 px-6 pb-24 md:grid-cols-3 md:px-12">

        {features.map(({ title, text, Icon }) => (

          <div
            key={title}
            className="flex items-center gap-5 rounded-2xl border border-white/10 bg-[#0D1510] p-7 transition hover:border-emerald-400/50"
          >

            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-emerald-400/10">
              <Icon className="text-emerald-400" size={30} />
            </div>

            <div>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-400">
                {text}
              </p>
            </div>

          </div>

        ))}

      </section>

      {/* FITNESS STATS */}

      <section className="border-y border-white/10 bg-[#0D1510] px-6 py-20 md:px-12">

        <div className="mx-auto grid max-w-6xl gap-10 text-center sm:grid-cols-3">

          <div>
            <Users className="mx-auto mb-4 text-emerald-400" size={34} />
            <h3 className="text-4xl font-black">500+</h3>
            <p className="mt-2 text-sm text-zinc-400">Fitness Enthusiasts</p>
          </div>

          <div>
            <Trophy className="mx-auto mb-4 text-emerald-400" size={34} />
            <h3 className="text-4xl font-black">15+</h3>
            <p className="mt-2 text-sm text-zinc-400">Expert Trainers</p>
          </div>

          <div>
            <Activity className="mx-auto mb-4 text-emerald-400" size={34} />
            <h3 className="text-4xl font-black">24/7</h3>
            <p className="mt-2 text-sm text-zinc-400">Fitness Access</p>
          </div>

        </div>

      </section>

      {/* CTA */}

      <section className="relative isolate overflow-hidden px-6 py-28 text-center">

        <div
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={bg("/images/home/hero-gym.jpg")}
        />

        <div className="absolute inset-0 z-10 bg-black/75" />

        <div className="relative z-20 mx-auto max-w-3xl">

          <p className="text-xs font-bold uppercase tracking-[4px] text-emerald-400">
            Your Fitness Journey Starts Here
          </p>

          <h2 className="mt-5 text-4xl font-black uppercase leading-tight md:text-6xl">
            Your Time Is
            <span className="text-emerald-400"> Now.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-zinc-300">
            Stop waiting for the perfect moment. Start today and become
            the strongest version of yourself.
          </p>

          <Link
            href="/signup"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-emerald-400 px-9 py-4 font-bold text-black transition hover:-translate-y-1 hover:bg-emerald-300"
          >
            Join ZenGym
            <ArrowRight size={19} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 bg-[#070B09] px-6 py-10">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">

          <span className="text-2xl font-black">
            ZEN<span className="text-emerald-400">GYM.</span>
          </span>

          <p className="text-sm text-zinc-500">
            Train Hard. Stay Strong. Live Better.
          </p>

          <p className="text-sm text-zinc-500">
            © {new Date().getFullYear()} ZenGym. All rights reserved.
          </p>

        </div>

      </footer>

    </main>
  );
}


