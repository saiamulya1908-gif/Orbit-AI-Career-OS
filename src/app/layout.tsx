import type { Metadata } from "next";
import {
  Manrope,
  Inter,
  Geist,
  Geist_Mono,
  Playfair_Display,
} from "next/font/google";
import { OrbitMotionProvider } from "@/components/ui/motion-primitives";
import { OrbitProvider } from "@/components/providers/orbit-provider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ORBIT AI — Your Career. Your Direction.",
  description:
    "Clarity for your future. Intelligence for every next step. An AI-powered Career Operating System helping students discover strengths, explore Telangana & global career paths, build projects, and launch careers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#101010] text-[#F5F4F0] antialiased selection:bg-[#A99B83]/30 selection:text-[#F5F4F0]">
        <OrbitMotionProvider>
          <OrbitProvider>{children}</OrbitProvider>
        </OrbitMotionProvider>
      </body>
    </html>
  );
}
