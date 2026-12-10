import type { Metadata } from "next";
import { Barlow, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import EmberBackground from "../components/EmberBackground";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Deep Ignite — AI Gym & Fitness Assistant",
  description:
    "Track workouts, analyze performance, and get AI-powered sports nutrition plans.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${barlow.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
      >
        <EmberBackground />
        {children}
      </body>
    </html>
  );
}