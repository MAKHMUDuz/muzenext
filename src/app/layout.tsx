import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VT323, Cinzel, Playfair_Display } from "next/font/google";
import "./globals.css";
import "../styles/museum.css";
import "../features/detective/detective.css";
import "../features/gazi-museum/gazi-museum.css";

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-vt323",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: {
    default: "Gazi Üniversitesi — Taşların Hafızası",
    template: "%s · Gazi Üniversitesi",
  },
  description:
    "1926'dan 2026'ya uzanan bir Cumhuriyet mirası: Gazi Üniversitesi tarihî Rektörlük binası ve Resim ve Heykel Müzesi koleksiyonunu keşfeden eğitsel dijital müze deneyimi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="tr" className={`${vt323.variable} ${cinzel.variable} ${playfair.variable}`}>
      <body className="bg-[#0f0e0d] text-[#e8e4d9] overflow-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
