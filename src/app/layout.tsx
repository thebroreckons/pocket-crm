import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Pocket CRM - Simple CRM for Small Business",
  description:
    "The CRM that actually saves you time. No consultants. No per-user fees. Just $29/month. Unlimited everything.",
  keywords: ["CRM", "small business", "sales", "pipeline", "contacts"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-gray-50 font-sans">{children}</body>
    </html>
  );
}
