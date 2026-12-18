// File: app/layout.tsx  (v2: + handwritten font "Caveat")
import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Space_Grotesk, Caveat } from "next/font/google";
import Header from "@/components/header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat" });

export const metadata: Metadata = {
  title: "Prépa Sfax",
  description: "Cours, TD corrigés, DS et sujets de concours pour les prépas MP, PC, PT et BG.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${spaceGrotesk.variable} ${caveat.variable} h-full antialiased font-sans`}
    >
      <body className="min-h-full">
        <Suspense fallback={<div className="h-16 border-b" />}>
          <Header />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
