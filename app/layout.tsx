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
  title: "NYC FoodSafe — Real Restaurant Health Violations & Pest Checks",
  description:
    "Look behind the A grade: check real NYC DOHMH restaurant inspection violations, critical citations, and pest flags before ordering.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${body.variable} ${outfit.variable} min-h-screen antialiased`}
      >
        <NycNowBar current="food" />
        {children}
      </body>
    </html>
  );
}
