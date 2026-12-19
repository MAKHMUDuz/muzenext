"use client";

import dynamic from "next/dynamic";

import { LoadingScreen } from "./LoadingScreen";

const GaziGame = dynamic(() => import("./GaziGame").then((module) => module.GaziGame), {
  ssr: false,
  loading: () => <LoadingScreen message="Müze kapıları açılıyor…" />,
});

export function GaziExperience() {
  return <GaziGame />;
}
