import type { Metadata } from "next";
import { IBM_Plex_Mono, Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OfferBanner } from "@/components/OfferBanner";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const bangla = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
});

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-latin",
});

export const metadata: Metadata = {
  title: "ঋণবন্ধু — RinBondhu | বাংলা লোন ও আর্থিক উপদেষ্টা",
  description:
    "বাংলাদেশের ক্ষুদ্র ব্যবসায়ী, কৃষক ও নারী উদ্যোক্তাদের জন্য যাচাইকৃত ব্যাংক ও এনজিও লোনের বাংলা ও ইংরেজি AI উপদেষ্টা, কিস্তি ক্যালকুলেটর ও ডকুমেন্ট চেকলিস্ট।",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body
        className={`${bangla.variable} ${display.variable} ${mono.variable} min-h-screen flex flex-col font-sans antialiased bg-background text-foreground`}
      >
        <LanguageProvider>
          <AuthProvider>
            <Navbar />
            <OfferBanner />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster position="top-right" />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}