import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { BackgroundProvider } from "@/contexts/BackgroundContext";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import SimpleAnalytics from "@/components/SimpleAnalytics";
import Analytics from "@/components/Analytics";
import MobileNotification from "@/components/MobileNotification";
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
  title: 'RateMyUnits - Student Reviews for University Units',
  description: 'Find and share honest reviews of university units to help you make informed decisions about your studies.',
  icons: {
    icon: [
      { url: '/RMULOGOFinale.png', type: 'image/png' },
    ],
    apple: '/RMULOGOFinale.png',
    shortcut: '/RMULOGOFinale.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/RMULOGOFinale.png?v=4" type="image/png" />
        <link rel="shortcut icon" href="/RMULOGOFinale.png?v=4" type="image/png" />
        <link rel="apple-touch-icon" href="/RMULOGOFinale.png?v=4" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="bd156391-3143-4f43-bbfd-f285c54d9726"
          strategy="afterInteractive"
        />
        <GoogleAnalytics />
        <SimpleAnalytics />
        <ThemeProvider>
          <BackgroundProvider>
            <Suspense fallback={null}>
              <Analytics />
            </Suspense>
            <MobileNotification />
            {children}
          </BackgroundProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
