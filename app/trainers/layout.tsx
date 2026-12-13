
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    absolute: "Expert Gym Trainers | ZenGym",
  },
  description:
    "Meet ZenGym's experienced fitness trainers. Explore their specializations, training expertise, and find the right coach for your fitness journey.",
  alternates: {
    canonical: "/trainers",
  },
  openGraph: {
    title: "Expert Gym Trainers | ZenGym",
    description:
      "Meet our experienced gym trainers and discover expert fitness coaching at ZenGym.",
    url: "/trainers",
    type: "website",
  },
};

export default function TrainersLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}
