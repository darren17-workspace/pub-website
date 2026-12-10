import type { Metadata } from "next";
import { Suspense } from "react";
import { Poppins, Playfair_Display, Dancing_Script } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import AgeGate from "@/components/AgeGate";
import SiteChrome from "@/components/SiteChrome";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"], // the hero's rotating word is italic
  variable: "--font-playfair",
});

const dancing = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-dancing",
});

export const metadata: Metadata = {
  title: {
    default: "Mzansi Kwa Bobo's Pub | Drinks and Events",
    template: "%s | Mzansi Kwa Bobo's Pub",
  },
  description: "Good vibes, cold drinks and live music. See what's on and what we pour.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${playfair.variable} ${dancing.variable} flex min-h-screen flex-col font-sans antialiased`}
      >
        <SiteChrome
          header={<Header />}
          footer={<Footer />}
          extras={
            <>
              <BackToTop />
              <Suspense fallback={null}>
                <AgeGate />
              </Suspense>
            </>
          }
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}