
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    absolute: "About ZenGym | Fitness Programs & Expert Trainers",
  },
  description:
    "Discover ZenGym's fitness programs, experienced trainers, gym memberships, and our approach to helping you achieve your fitness goals.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About ZenGym | Fitness Programs & Expert Trainers",
    description:
      "Explore ZenGym's training programs, expert coaching, and membership options.",
    url: "/about",
    type: "website",
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}
