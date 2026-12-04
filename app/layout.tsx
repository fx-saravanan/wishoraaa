import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { siteUrl } from "@/lib/site";

const display = Playfair_Display({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "WISHORAA — New Year Wishes",
  description: "Create a personalised 3D New Year greeting with optional music, seal it until midnight, and share it with a link.",
  openGraph: { title: "WISHORAA — New Year Wishes", description: "Create a personalised 3D New Year greeting and share it with a link.", siteName: "WISHORAA", type: "website" },
  twitter: { card: "summary_large_image", title: "WISHORAA — New Year Wishes", description: "Create a personalised 3D New Year greeting and share it with a link." },
};
export const viewport: Viewport = { themeColor: "#101222", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable}`}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block" />
      </head>
      <body className="bg-surface font-body-md text-body-md text-on-surface antialiased selection:bg-primary selection:text-on-primary">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-primary-container focus:text-on-primary-container focus:px-4 focus:py-2 focus:rounded-lg">Skip to content</a>
        <Header />
        <main id="main" className="w-full pt-20 min-h-screen bg-surface">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
