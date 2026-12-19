import type { QualityLevel } from "../types";

export interface QualityProfile {
  id: QualityLevel;
  label: string;
  description: string;
  pixelRatioCap: number;
  minPixelRatio: number;
  shadowMapSize: number;
  shadows: boolean;
  bloom: boolean;
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  extraLights: number;
  adaptive: boolean;
  targetFps: number;
  anisotropy: number;
  /** Cap for the number of interior lights that cast shadows. */
  shadowLights: number;
}

export const QUALITY_PROFILES: Record<QualityLevel, QualityProfile> = {
  low: {
    id: "low",
    label: "Düşük",
    description: "Zayıf cihazlar için: düşük çözünürlük, gölge ve bloom kapalı.",
    pixelRatioCap: 1,
    minPixelRatio: 0.6,
    shadowMapSize: 1024,
    shadows: false,
    bloom: false,
    bloomStrength: 0,
    bloomRadius: 0,
    bloomThreshold: 1,
    extraLights: 4,
    adaptive: true,
    targetFps: 30,
    anisotropy: 2,
    shadowLights: 0,
  },
  balanced: {
    id: "balanced",
    label: "Dengeli",
    description: "Varsayılan: gölgeler, post-processing olmadan doğal aydınlatma ve dengeli çözünürlük.",
    pixelRatioCap: 1.6,
    minPixelRatio: 0.75,
    shadowMapSize: 2048,
    shadows: true,
    bloom: false,
    bloomStrength: 0,
    bloomRadius: 0,
    bloomThreshold: 1,
    extraLights: 8,
    adaptive: true,
    targetFps: 45,
    anisotropy: 4,
    shadowLights: 0,
  },
  high: {
    id: "high",
    label: "Yüksek",
    description: "Daha keskin gölgeler, daha fazla ışık ve yalnızca parlak kaynaklarda çok hafif bloom.",
    pixelRatioCap: 2,
    minPixelRatio: 0.9,
    shadowMapSize: 3072,
    shadows: true,
    bloom: true,
    bloomStrength: 0.06,
    bloomRadius: 0.35,
    bloomThreshold: 0.92,
    extraLights: 12,
    adaptive: true,
    targetFps: 55,
    anisotropy: 8,
    shadowLights: 2,
  },
  ultra: {
    id: "ultra",
    label: "Ultra",
    description: "Güçlü ekran kartları için en yüksek gerçek zamanlı kalite.",
    pixelRatioCap: 2,
    minPixelRatio: 1,
    shadowMapSize: 4096,
    shadows: true,
    bloom: true,
    bloomStrength: 0.06,
    bloomRadius: 0.4,
    bloomThreshold: 0.92,
    extraLights: 14,
    adaptive: false,
    targetFps: 60,
    anisotropy: 16,
    shadowLights: 4,
  },
  cinematic: {
    id: "cinematic",
    label: "Sinematik",
    description:
      "Gerçek zamanlı sinematik görünüm; isteğe bağlı ışın izleme (path tracing) deneysel modu bu profilde açılabilir.",
    pixelRatioCap: 2,
    minPixelRatio: 1,
    shadowMapSize: 4096,
    shadows: true,
    bloom: true,
    bloomStrength: 0.06,
    bloomRadius: 0.4,
    bloomThreshold: 0.92,
    extraLights: 14,
    adaptive: false,
    targetFps: 60,
    anisotropy: 16,
    shadowLights: 4,
  },
};

export function getQualityProfile(level: QualityLevel): QualityProfile {
  return QUALITY_PROFILES[level] ?? QUALITY_PROFILES.balanced;
}
