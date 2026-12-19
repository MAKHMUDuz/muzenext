import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import type { QualityProfile } from "./QualityProfiles";

/**
 * Minimal post-processing chain (render → bloom → tone-mapped output). The
 * composer is bypassed entirely when the quality profile has bloom disabled.
 */
export class PostProcessing {
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private enabled = false;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.Camera;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, profile: QualityProfile) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.applyProfile(profile);
  }

  applyProfile(profile: QualityProfile): void {
    this.enabled = profile.bloom;
    if (!profile.bloom) {
      this.disposeComposer();
      return;
    }
    if (!this.composer) {
      const size = this.renderer.getSize(new THREE.Vector2());
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloom = new UnrealBloomPass(
        new THREE.Vector2(size.x, size.y),
        profile.bloomStrength,
        profile.bloomRadius,
        profile.bloomThreshold,
      );
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }
    if (this.bloom) {
      this.bloom.strength = profile.bloomStrength;
      this.bloom.radius = profile.bloomRadius;
      this.bloom.threshold = profile.bloomThreshold;
    }
  }

  setSize(width: number, height: number): void {
    if (this.composer) {
      this.composer.setPixelRatio?.(this.renderer.getPixelRatio());
      this.composer.setSize(width, height);
    }
  }

  render(dt: number): void {
    if (this.enabled && this.composer) {
      this.composer.render(dt);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private disposeComposer(): void {
    this.composer?.dispose();
    this.composer = null;
    this.bloom?.dispose();
    this.bloom = null;
  }

  dispose(): void {
    this.disposeComposer();
  }
}
