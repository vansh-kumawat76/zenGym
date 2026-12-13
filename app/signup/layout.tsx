
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Member Signup | ZenGym",
  description: "Create your ZenGym member account and begin your fitness journey.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}
