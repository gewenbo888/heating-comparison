import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://heat.psyverse.fun"),
  title: "Heating Methods · Compared | 采暖方式对比",
  description:
    "36 heating systems scored on overall performance, energy efficiency, and carbon avoidance — heat pumps, gas furnaces, district heating, biomass, solar thermal and more. Bilingual EN/中文.",
  keywords: ["heat pump", "heating efficiency", "COP", "AFUE", "district heating", "geothermal", "solar thermal", "biomass heating", "heating comparison", "采暖", "热泵", "地热", "区域供暖"],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: {
    canonical: "/",
    languages: { en: "/", "zh-CN": "/", "x-default": "/" },
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Heating Methods · Compared" }],
    title: "Heating Methods · Compared",
    description: "36 heating systems scored on efficiency, carbon avoidance, and overall performance — heat pumps, gas, district, biomass, solar.",
    url: "https://heat.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: "Heating Methods · Compared",
    description: "36 heating systems compared by efficiency, carbon, and cost. Heat pumps to wood stoves. Bilingual EN/中文.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#c2410c" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
        {children}
      </body>
    </html>
  );
}
