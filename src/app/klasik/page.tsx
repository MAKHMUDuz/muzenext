import type { Metadata } from "next";

import MuseumGame from "@/features/museum/MuseumGame";

export const metadata: Metadata = {
  title: "Klasik 2B Müze — Gazi Üniversitesi 100. Yıl Sanal Müze",
  description:
    "Gazi Üniversitesi 100. Yıl Sanal Müzesi'nin klasik 2B keşif modu.",
};

export default function ClassicMuseumPage() {
  return <MuseumGame />;
}
