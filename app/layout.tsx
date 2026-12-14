
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import GoogleProvider from "@/components/providers/GoogleProvider";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://zengym.onrender.com/#organization",
      name: "ZenGym",
      url: "https://zengym.onrender.com",
    },
    {
      "@type": "WebSite",
      "@id": "https://zengym.onrender.com/#website",
      name: "ZenGym",
      url: "https://zengym.onrender.com",
      publisher: {
        "@id": "https://zengym.onrender.com/#organization",
      },
    },
  ],
};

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />

        <GoogleProvider>
          {children}
        </GoogleProvider>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="dark"
        />

        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />

            <Script
              id="google-analytics"
              strategy="afterInteractive"
            >
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
