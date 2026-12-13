import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";
import "./nycnow.css";
import NycNowBar from "@/components/NycNowBar";

const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nycnow.app"),
  title: "NYC FoodSafe — Real Restaurant Health Violations & Pest Checks",
  description:
    "Look behind the A grade: check real NYC DOHMH restaurant inspection violations, critical citations, and pest flags before ordering.",
  // This app also answers on its own domains. nycnow.app is the address search engines should index.
  alternates: { canonical: "https://nycnow.app/food" },
  openGraph: {
    type: "website",
    siteName: "NYC Now",
    url: "https://nycnow.app/food",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${body.variable} ${outfit.variable} min-h-screen antialiased`}
      >
        <NycNowBar current="food" />
        {children}
      </body>
    </html>
  );
}
