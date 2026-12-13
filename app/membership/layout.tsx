
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    absolute: "Gym Membership Plans & Pricing | ZenGym",
  },
  description:
    "Explore ZenGym membership plans and pricing. Compare fitness membership options and choose the right plan for your workout goals.",
  alternates: {
    canonical: "/membership",
  },
  openGraph: {
    title: "Gym Membership Plans & Pricing | ZenGym",
    description:
      "Find the right ZenGym membership plan and start your fitness journey today.",
    url: "/membership",
    type: "website",
  },
};

export default function MembershipLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}
