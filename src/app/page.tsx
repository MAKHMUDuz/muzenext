import type { Metadata } from "next";

import { GaziExperience } from "@/features/gazi-museum/components/GaziExperience";

export const metadata: Metadata = {
  title: "Gazi Üniversitesi — Taşların Hafızası",
  description:
    "1926'dan 2026'ya uzanan bir Cumhuriyet mirası: Gazi Üniversitesi'nin tarihî Rektörlük binasını ve Resim ve Heykel Müzesi koleksiyonunu 3B keşif, görevler ve belgelerle tanı.",
};

export default function HomePage() {
  return <GaziExperience />;
}
