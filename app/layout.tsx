import type { Metadata } from "next";
import { Barlow_Condensed, DM_Mono, Hanken_Grotesk } from "next/font/google";
import { ProfileProvider } from "@/contexts/profile-context";
import "./globals.css";

const displayFont = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const bodyFont = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const monoFont = DM_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "SMU Career Companion",
  description:
    "Career intelligence for SMU Masters students: interview prep, job board, and GitHub resource discovery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <ProfileProvider>{children}</ProfileProvider>
      </body>
    </html>
  );
}
