import type { Metadata } from "next";
import { VT323, Cinzel, Playfair_Display } from "next/font/google";
import "./globals.css";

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
  title: "Sanal Müze Keşif - Usta Eserler",
  description: "2D Müze Keşif Uygulaması",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${vt323.variable} ${cinzel.variable} ${playfair.variable}`}>
      <body className="bg-[#0f0e0d] text-[#e8e4d9] overflow-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
