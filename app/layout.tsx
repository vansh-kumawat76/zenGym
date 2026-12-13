import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import GoogleProvider from "@/components/providers/GoogleProvider";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  metadataBase: new URL("https://zengym.onrender.com"),

  title: {
    default: "ZenGym | Fitness & Gym",
    template: "%s | ZenGym",
  },

  description:
    "Welcome to ZenGym. Explore fitness programs, expert trainers, workout plans and membership options to start your fitness journey.",

  applicationName: "ZenGym",

  verification: {
  google: "IxQFHWbZtxaStEUi4Z-MIL4Yaqj8CG27ReqYGa07c20",
},

  openGraph: {
    title: "ZenGym | Fitness & Gym",
    description:
      "Explore fitness programs, expert trainers and membership options at ZenGym.",
    url: "https://zengym.onrender.com",
    siteName: "ZenGym",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleProvider>
 {children}
        </GoogleProvider>
 
  {/* {children} */}
  <ToastContainer
  position="top-right"
  autoClose={3000}
  theme="dark"
/>
</body>
    </html>
  );
}
