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
  title: "NYC Restaurant Health Grades & Inspections | FoodSafe",
  description:
    "Look up any NYC restaurant's health grade, DOHMH inspection score, critical violations and pest flags before you order. Free, no sign-up.",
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
