import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Gym Franchise Locations in India | ZenGym",
  },

  description:
    "Explore ZenGym franchise locations across India. Discover our gym franchise network, available cities, and opportunities to grow with ZenGym.",

  keywords: [
    "ZenGym franchise locations",
    "Gym franchise locations in India",
    "ZenGym gyms in India",
    "Gym franchise network",
    "Fitness franchise India",
  ],

  alternates: {
    canonical: "https://zengym.onrender.com/franchise-locations",
  },

  openGraph: {
    title: "Gym Franchise Locations in India | ZenGym",
    description:
      "Explore ZenGym franchise locations across India and discover our growing fitness network.",
    url: "https://zengym.onrender.com/franchise-locations",
    siteName: "ZenGym",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gym Franchise Locations in India | ZenGym",
    description:
      "Explore ZenGym franchise locations across India and discover our growing fitness network.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "ZenGym Franchise Locations",
  description:
    "Explore ZenGym franchise locations across India and discover our growing fitness network.",
  url: "https://zengym.onrender.com/franchise-locations",
  inLanguage: "en-IN",
  isPartOf: {
    "@type": "WebSite",
    name: "ZenGym",
    url: "https://zengym.onrender.com",
  },
};

export default function FranchiseLocationsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
