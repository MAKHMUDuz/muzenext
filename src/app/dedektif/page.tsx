import type { Metadata } from "next";

import { DetectiveExperience } from "@/features/detective/components/DetectiveExperience";

export const metadata: Metadata = {
  title: "Sanat Tarihi Dedektifleri — Gazi Üniversitesi 100. Yıl Sanal Müze",
  description:
    "Gazi Üniversitesi 100. Yıl Sanal Müzesi'nde 3B keşif ve eser inceleme tabanlı eğitsel oyun: eserlerin dönemini, sanatçısını ve akımını kanıtlarla çöz.",
};

export default function DetectivePage() {
  return <DetectiveExperience />;
}
