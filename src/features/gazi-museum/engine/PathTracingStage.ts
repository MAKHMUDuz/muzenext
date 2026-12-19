import * as THREE from "three";

import type { PathTraceStatus } from "../types";

type StatusHandler = (status: PathTraceStatus) => void;

interface PathTracerLike {
  samples: number;
  renderScale: number;
  minSamples: number;
  renderDelay: number;
  fadeDuration: number;
  rasterizeScene: boolean;
  setScene(scene: THREE.Scene, camera: THREE.Camera): Promise<unknown> | unknown;
  renderSample(): void;
  dispose(): void;
}

/**
 * Optional, experimental path-traced still mode using three-gpu-pathtracer.
 * It is loaded lazily, guarded against failure, and always reports honestly
 * when the device or scene cannot be traced. The normal rasterised renderer
 * remains the primary experience.
 */
export class PathTracingStage {
  private tracer: PathTracerLike | null = null;
  private active = false;
  private cancelled = false;
  private status: PathTraceStatus = { state: "idle", message: "Hazır" };

  get isActive(): boolean {
    return this.active;
  }

  getStatus(): PathTraceStatus {
    return this.status;
  }

  private setStatus(status: PathTraceStatus, onStatus: StatusHandler): void {
    this.status = status;
    onStatus(status);
  }

  async start(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    onStatus: StatusHandler,
  ): Promise<boolean> {
    if (this.active) {
      return true;
    }
    this.cancelled = false;
    this.setStatus(
      { state: "preparing", message: "Sahne ışın izlemeye hazırlanıyor…" },
      onStatus,
    );
    try {
      const pathtracerModule = await import("three-gpu-pathtracer");
      if (this.cancelled) {
        this.setStatus({ state: "cancelled", message: "İptal edildi" }, onStatus);
        return false;
      }
      const WebGLPathTracer = (pathtracerModule as unknown as {
        WebGLPathTracer: new (renderer: THREE.WebGLRenderer) => PathTracerLike;
      }).WebGLPathTracer;
      if (!WebGLPathTracer) {
        throw new Error("WebGLPathTracer bu sürümde bulunamadı.");
      }
      const tracer = new WebGLPathTracer(renderer);
      tracer.renderScale = 1;
      tracer.minSamples = 2;
      tracer.renderDelay = 0;
      tracer.fadeDuration = 250;
      tracer.rasterizeScene = true;
      this.tracer = tracer;

      this.setStatus(
        { state: "preparing", message: "Sahne geometrisi hazırlanıyor (BVH)…" },
        onStatus,
      );
      await tracer.setScene(scene, camera);
      if (this.cancelled) {
        tracer.dispose();
        this.tracer = null;
        this.setStatus({ state: "cancelled", message: "İptal edildi" }, onStatus);
        return false;
      }
      this.active = true;
      this.setStatus(
        { state: "rendering", message: "Örnekler birikiyor…", samples: 0 },
        onStatus,
      );
      return true;
    } catch (error) {
      console.warn("Path tracing başlatılamadı", error);
      this.tracer?.dispose();
      this.tracer = null;
      this.active = false;
      this.setStatus(
        {
          state: "unavailable",
          message:
            "Bu cihazda veya sahnede ışın izleme başlatılamadı; gerçek zamanlı yüksek kalite profili kullanılmaya devam ediyor.",
        },
        onStatus,
      );
      return false;
    }
  }

  /** Renders one accumulating sample and reports progress periodically. */
  renderSample(onStatus: StatusHandler): void {
    if (!this.tracer) {
      return;
    }
    this.tracer.renderSample();
    const samples = this.tracer.samples;
    if (samples % 8 === 0) {
      this.setStatus(
        {
          state: "rendering",
          message: `Örnek ${samples} · ışın izleme açıkken hareket duraklatılır`,
          samples,
        },
        onStatus,
      );
    }
  }

  stop(onStatus: StatusHandler): void {
    this.cancelled = true;
    this.active = false;
    this.tracer?.dispose();
    this.tracer = null;
    this.setStatus({ state: "idle", message: "Kapatıldı" }, onStatus);
  }

  dispose(): void {
    this.cancelled = true;
    this.active = false;
    this.tracer?.dispose();
    this.tracer = null;
  }
}
