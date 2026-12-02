import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import AdSenseScript from "@/components/AdSenseScript";
import "./globals.css";
import "./nightdesk.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {AccountProvider} from "@/contexts/AccountContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { BackgroundProvider } from "@/contexts/BackgroundContext";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import SimpleAnalytics from "@/components/SimpleAnalytics";
import Analytics from "@/components/Analytics";
import MobileNotification from "@/components/MobileNotification";
import CookieConsent from "@/components/CookieConsent";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // AdSense site ownership (the ad script itself no longer loads on the home page).
  other: { "google-adsense-account": "ca-pub-5441503750649492" },
  title: {
    default: "RateMyUnits - Student Reviews for University Units & Courses",
    template: "%s | RateMyUnits"
  },
  description: "Discover honest, student-written reviews for university units across USYD, UoA, and UWA. Make informed decisions about your courses with comprehensive ratings on teaching quality, workload, and student experience. Join thousands of students sharing their academic insights.",
  keywords: [
    // Brand
    "RateMyUnits",
    // Generic intent
    "university unit reviews",
    "university course reviews",
    "student reviews",
    "unit ratings",
    "course ratings",
    "university subject reviews",
    "course selection help",
    "university degree planning",
    // USYD
    "USYD review",
    "USYD reviews",
    "USYD unit review",
    "USYD unit reviews",
    "USYD course review",
    "University of Sydney reviews",
    "University of Sydney unit reviews",
    // UoA
    "UoA review",
    "UoA reviews",
    "UoA unit review",
    "UoA unit reviews",
    "University of Auckland reviews",
    "University of Auckland unit reviews",
    // UWA
    "UWA review",
    "UWA reviews",
    "UWA unit review",
    "UWA unit reviews",
    "UWA course review",
    "University of Western Australia reviews",
    "University of Western Australia unit reviews",
  ],
  authors: [{ name: "RateMyUnits" }],
  creator: "RateMyUnits",
  publisher: "RateMyUnits",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://ratemyunits.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "RateMyUnits - Student Reviews for University Units",
    description: "Read honest reviews from real students about university units. Make informed decisions about your courses with comprehensive ratings and insights.",
    url: 'https://ratemyunits.com',
    siteName: 'RateMyUnits',
    locale: 'en_AU',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'RateMyUnits - Student-driven university course reviews',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RateMyUnits - Student Reviews for University Units',
    description: 'Discover honest student reviews for university courses. Make better academic decisions with RateMyUnits.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Prevent white flash - inline style loads immediately */}
        <style dangerouslySetInnerHTML={{__html: `
          html { background-color: #0f172a !important; }
          body { background-color: #0f172a !important; }
        `}} />
        <link rel="icon" href="/rmu-mark-180.png?v=5" type="image/png" />
        <link rel="shortcut icon" href="/rmu-mark-180.png?v=5" type="image/png" />
        <link rel="apple-touch-icon" href="/rmu-mark-180.png?v=5" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AdSenseScript />
        <Script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="bd156391-3143-4f43-bbfd-f285c54d9726"
          strategy="afterInteractive"
        />
        <ThemeProvider>
          <BackgroundProvider>
            <GoogleAnalytics />
            <SimpleAnalytics />
            <Suspense fallback={null}>
              <Analytics />
            </Suspense>

            {/* <CookieConsent /> */}
            <AccountProvider><div className="nd-shell"><div className="nd-frame"><Header/><div className="nd-route">{children}</div><Footer/></div></div></AccountProvider>
          </BackgroundProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
