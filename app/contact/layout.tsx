
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with ZenGym for membership inquiries, fitness programs, personal training and support. We're here to help you start your fitness journey.",

  alternates: {
    canonical: "/contact",
  },

  openGraph: {
    title: "Contact Us | ZenGym",
    description:
      "Have questions about ZenGym memberships or fitness programs? Contact our team today.",
    url: "https://zengym.onrender.com/contact",
    siteName: "ZenGym",
    type: "website",
  },
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
