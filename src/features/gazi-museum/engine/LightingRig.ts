import * as THREE from "three";

import { collection, getArtworkPlacement } from "../data/collection";
import { FLOOR_Y } from "../data/world";
import type { QualityProfile } from "./QualityProfiles";

export type TimeOfDay = "day" | "dusk" | "night";

interface Preset {
  skyTop: string;
  skyHorizon: string;
  fog: string;
  fogDensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  interiorIntensity: number;
  artworkSpotIntensity: number;
}

/**
 * Restrained museum lighting presets. Day values follow the approved plan:
 * hemisphere ≈ 0.5, ambient ≈ 0.1, sun ≈ 2.2, environment ≈ 0.3 (set on the
 * scene by the engine). Interior fixtures are deliberately modest and never
 * pure white; the visible lamp geometry uses its own low-emissive material.
 */
const PRESETS: Record<TimeOfDay, Preset> = {
  day: {
    skyTop: "#7fa9c9",
    skyHorizon: "#e6dfcc",
    fog: "#ded7c2",
    fogDensity: 0.0055,
    sunColor: "#fff1d6",
    sunIntensity: 2.2,
    sunPosition: [-26, 40, 30],
    hemiSky: "#d6e7f4",
    hemiGround: "#8a7b62",
    hemiIntensity: 0.5,
    ambientColor: "#fff4e0",
    ambientIntensity: 0.1,
    interiorIntensity: 2.0,
    artworkSpotIntensity: 7.5,
  },
  dusk: {
    skyTop: "#3d3f63",
    skyHorizon: "#e2a468",
    fog: "#b08866",
    fogDensity: 0.0085,
    sunColor: "#ffb877",
    sunIntensity: 1.15,
    sunPosition: [34, 12, 26],
    hemiSky: "#8c86a8",
    hemiGround: "#6a5038",
    hemiIntensity: 0.3,
    ambientColor: "#ffd9b0",
    ambientIntensity: 0.08,
    interiorIntensity: 3.0,
    artworkSpotIntensity: 8.5,
  },
  night: {
    skyTop: "#0a1120",
    skyHorizon: "#26304a",
    fog: "#141a2a",
    fogDensity: 0.011,
    sunColor: "#9fb4e0",
    sunIntensity: 0.2,
    sunPosition: [22, 34, -18],
    hemiSky: "#34405e",
    hemiGround: "#1c1a18",
    hemiIntensity: 0.18,
    ambientColor: "#9db2d8",
    ambientIntensity: 0.06,
    interiorIntensity: 4.0,
    artworkSpotIntensity: 9.5,
  },
};

const INTERIOR_LIGHT_POSITIONS: [number, number, number][] = [
  [-4.5, 5.4, 4.2],
  [4.5, 5.4, 4.2],
  [0, 5.4, 6.8],
  [-6, 5.6, -3],
  [0, 5.6, -3],
  [6, 5.6, -3],
  [-6, 5.6, -8.5],
  [0, 5.6, -8.5],
  [6, 5.6, -8.5],
  [0, 5.6, -10.2],
  [-10, 5.6, -6],
  [10, 5.6, -6],
  [0, 3.2, 2.95],
  [0, 5.4, 8.2],
];

const ARTWORK_CENTER_Y = FLOOR_Y + 2.95;

/**
 * Holds every light in the scene and switches between day, dusk and night
 * presets. Artwork spotlights are aimed directly at each framed work from
 * inside the room; their count and the interior fill lights are scaled by the
 * active quality profile.
 */
export class LightingRig {
  readonly sun: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly ambient: THREE.AmbientLight;
  private readonly sky: THREE.Mesh;
  private readonly interiorLights: THREE.PointLight[] = [];
  private readonly artworkSpots: THREE.SpotLight[] = [];
  private readonly artworkSpotTargets: THREE.Object3D[] = [];
  private readonly skyMaterial: THREE.ShaderMaterial;
  private profile: QualityProfile;
  private timeOfDay: TimeOfDay;
  private readonly scene: THREE.Scene;

  constructor(scene: THREE.Scene, profile: QualityProfile, timeOfDay: TimeOfDay) {
    this.scene = scene;
    this.profile = profile;
    this.timeOfDay = timeOfDay;

    this.hemi = new THREE.HemisphereLight("#d6e7f4", "#8a7b62", 0.5);
    this.hemi.name = "hemi-light";
    scene.add(this.hemi);

    this.ambient = new THREE.AmbientLight("#fff4e0", 0.1);
    this.ambient.name = "ambient-light";
    scene.add(this.ambient);

    this.sun = new THREE.DirectionalLight("#fff1d6", 2.2);
    this.sun.name = "sun-light";
    this.sun.position.set(-26, 40, 30);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 140;
    this.sun.shadow.camera.left = -60;
    this.sun.shadow.camera.right = 60;
    this.sun.shadow.camera.top = 60;
    this.sun.shadow.camera.bottom = -60;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.6;
    scene.add(this.sun);
    scene.add(this.sun.target);
    this.sun.target.position.set(0, 0, 0);

    this.skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(PRESETS.day.skyTop) },
        horizonColor: { value: new THREE.Color(PRESETS.day.skyHorizon) },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          float t = smoothstep(-0.05, 0.65, h);
          gl_FragColor = vec4(mix(horizonColor, topColor, t), 1.0);
        }
      `,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), this.skyMaterial);
    this.sky.name = "sky-dome";
    scene.add(this.sky);

    for (const [x, y, z] of INTERIOR_LIGHT_POSITIONS) {
      const light = new THREE.PointLight("#ffd6a0", 2, 9.5, 2);
      light.position.set(x, y, z);
      light.castShadow = false;
      scene.add(light);
      this.interiorLights.push(light);
    }

    // Gallery spotlights aimed at every real artwork.
    for (const artwork of collection) {
      const placement = getArtworkPlacement(artwork);
      const normal = new THREE.Vector3(
        Math.sin(placement.rotationY),
        0,
        Math.cos(placement.rotationY),
      );
      const spot = new THREE.SpotLight("#ffe2b8", 7.5, 9, 0.42, 0.7, 2);
      spot.position.set(
        placement.x + normal.x * 2.2,
        ARTWORK_CENTER_Y + 1.75,
        placement.z + normal.z * 2.2,
      );
      spot.target.position.set(placement.x, ARTWORK_CENTER_Y, placement.z);
      spot.castShadow = false;
      spot.name = `artwork-spot-${artwork.id}`;
      scene.add(spot);
      scene.add(spot.target);
      this.artworkSpots.push(spot);
      this.artworkSpotTargets.push(spot.target);
    }

    this.applyPreset(PRESETS[timeOfDay]);
    this.applyQuality(profile);
  }

  getInteriorLights(): THREE.PointLight[] {
    return this.interiorLights;
  }

  getArtworkSpots(): THREE.SpotLight[] {
    return this.artworkSpots;
  }

  setTimeOfDay(timeOfDay: TimeOfDay, scene: THREE.Scene): void {
    this.timeOfDay = timeOfDay;
    const preset = PRESETS[timeOfDay];
    this.applyPreset(preset);
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.set(preset.fog);
      scene.fog.density = preset.fogDensity;
    }
    scene.background = new THREE.Color(preset.skyHorizon);
  }

  getTimeOfDay(): TimeOfDay {
    return this.timeOfDay;
  }

  private applyPreset(preset: Preset): void {
    this.sun.color.set(preset.sunColor);
    this.sun.intensity = preset.sunIntensity;
    this.sun.position.set(...preset.sunPosition);
    this.hemi.color.set(preset.hemiSky);
    this.hemi.groundColor.set(preset.hemiGround);
    this.hemi.intensity = preset.hemiIntensity;
    this.ambient.color.set(preset.ambientColor);
    this.ambient.intensity = preset.ambientIntensity;
    this.skyMaterial.uniforms.topColor.value.set(preset.skyTop);
    this.skyMaterial.uniforms.horizonColor.value.set(preset.skyHorizon);
    for (const light of this.interiorLights) {
      light.intensity = preset.interiorIntensity;
    }
    for (const spot of this.artworkSpots) {
      spot.intensity = preset.artworkSpotIntensity;
    }
  }

  applyQuality(profile: QualityProfile): void {
    this.profile = profile;
    this.sun.castShadow = profile.shadows;
    if (this.sun.shadow.mapSize.x !== profile.shadowMapSize) {
      this.sun.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
      // Force the shadow map to be re-created at the new resolution.
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
    const interiorLimit = Math.min(
      profile.extraLights,
      this.interiorLights.length,
    );
    this.interiorLights.forEach((light, index) => {
      light.visible = index < interiorLimit;
      light.castShadow = false;
    });
    const spotLimit =
      profile.extraLights <= 4 ? 10 : Math.min(profile.extraLights + 8, this.artworkSpots.length);
    this.artworkSpots.forEach((spot, index) => {
      spot.visible = index < spotLimit;
    });
  }

  getProfile(): QualityProfile {
    return this.profile;
  }

  dispose(): void {
    this.scene.remove(this.hemi, this.ambient, this.sun, this.sun.target, this.sky);
    this.hemi.dispose();
    this.ambient.dispose();
    this.sun.dispose();
    for (const light of this.interiorLights) {
      this.scene.remove(light);
      light.dispose();
    }
    for (const spot of this.artworkSpots) {
      this.scene.remove(spot);
      spot.dispose();
    }
    for (const target of this.artworkSpotTargets) {
      this.scene.remove(target);
    }
    this.artworkSpotTargets.length = 0;
    this.sky.geometry.dispose();
    this.skyMaterial.dispose();
  }
}
