import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VT323, Cinzel, Playfair_Display } from "next/font/google";
import "./globals.css";
import "../styles/museum.css";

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
  title: "Gazi Üniversitesi Sanal Müze — 100. Yıl",
  description: "Gazi Üniversitesi'nin kuruluşunun 100. yılına özel sanal müze deneyimi. 1926'dan bugüne, sanat ve tarih.",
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
