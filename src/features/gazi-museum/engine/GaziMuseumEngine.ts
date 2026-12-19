import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PointerLockControls } from "three/examples/jsm/controls/PointerLockControls.js";

import type {
  DebugSnapshot,
  EngineHotspotDef,
  EpisodeStop,
  PathTraceStatus,
  QualityLevel,
} from "../types";
import { EPISODE } from "../data/episode";
import { WORLD, getZoneAt } from "../data/world";
import type { ZoneId } from "../data/world";
import { allHotspots } from "../data/hotspots";
import { BuildingBuilder } from "./BuildingBuilder";
import { CollisionSolver } from "./CollisionSolver";
import { InteriorBuilder } from "./InteriorBuilder";
import { InteractionSystem } from "./InteractionSystem";
import { LightingRig } from "./LightingRig";
import type { TimeOfDay } from "./LightingRig";
import { MaterialsLibrary } from "./MaterialsLibrary";
import { PathTracingStage } from "./PathTracingStage";
import { PlayerController } from "./PlayerController";
import type { PlayerPose } from "./PlayerController";
import { PostProcessing } from "./PostProcessing";
import { getQualityProfile } from "./QualityProfiles";
import type { QualityProfile } from "./QualityProfiles";
import { AudioSystem } from "./AudioSystem";

export interface GaziEngineHandlers {
  onReady: () => void;
  onNearChange: (hotspot: EngineHotspotDef | null) => void;
  onInteract: (hotspotId: string) => void;
  onFps?: (fps: number) => void;
  onPose?: (pose: PlayerPose) => void;
  onZoneChange?: (zone: ZoneId) => void;
  onError?: (message: string) => void;
  onPathTraceStatus?: (status: PathTraceStatus) => void;
  onDebugSnapshot?: (snapshot: DebugSnapshot) => void;
}

export interface GaziEngineOptions {
  container: HTMLElement;
  quality: QualityLevel;
  timeOfDay: TimeOfDay;
  reducedMotion: boolean;
  completedHotspotIds: string[];
  sensitivity?: number;
  guidanceStop?: EpisodeStop | null;
  debugEnabled?: boolean;
  audio?: AudioSystem;
  handlers: GaziEngineHandlers;
}

interface InputState {
  dragging: boolean;
  lastX: number;
  lastY: number;
}

const DEFAULT_SENSITIVITY = 1;
const DEBUG_SNAPSHOT_INTERVAL = 0.5;

/**
 * Owns the WebGL renderer, scene, camera, input and the render loop. React
 * only creates it, sends it state changes and disposes it; no per-frame data
 * flows back into React state.
 *
 * Desktop look uses Three.js PointerLockControls: clicking the canvas locks
 * the pointer and mouse movement rotates the camera without holding a button.
 * Esc releases the lock (browser behaviour). A drag-to-look fallback and the
 * touch joystick remain for environments where pointer lock is unavailable.
 */
export class GaziMuseumEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly materials: MaterialsLibrary;
  private readonly lighting: LightingRig;
  private readonly player: PlayerController;
  private readonly interaction: InteractionSystem;
  private readonly post: PostProcessing;
  private readonly pointerControls: PointerLockControls;
  private readonly audio: AudioSystem;
  private readonly ownsAudio: boolean;
  private readonly pathTracing = new PathTracingStage();
  private readonly handlers: GaziEngineHandlers;
  private readonly container: HTMLElement;
  private readonly raycaster = new THREE.Raycaster();
  private readonly clock = new THREE.Clock();
  private readonly input: InputState = { dragging: false, lastX: 0, lastY: 0 };
  private readonly walkableMeshes: THREE.Object3D[] = [];
  private readonly envTarget: THREE.WebGLRenderTarget;
  private profile: QualityProfile;
  private quality: QualityLevel;
  private paused = false;
  private disposed = false;
  private reducedMotion: boolean;
  private pointerLocked = false;
  private lastPointerUnlockAt = -Infinity;
  private near: EngineHotspotDef | null = null;
  private frameHandle: number | null = null;
  private elapsed = 0;
  private fps = 60;
  private fpsAccumulator = 0;
  private fpsFrames = 0;
  private lastFpsReport = 0;
  private lastPoseReport = 0;
  private lastNearCheck = 0;
  private lastZoneCheck = 0;
  private debugTimer = 0;
  private debugEnabled: boolean;
  private zone: ZoneId | null = null;
  private resolutionScale = 1;
  private lowFpsTime = 0;
  private highFpsTime = 0;
  private basePixelRatio = 1;
  private sensitivity: number;
  private rendererName = "WebGL";
  private readonly resizeObserver: ResizeObserver;
  private readonly boundKeyDown: (event: KeyboardEvent) => void;
  private readonly boundKeyUp: (event: KeyboardEvent) => void;
  private readonly boundPointerDown: (event: PointerEvent) => void;
  private readonly boundPointerMove: (event: PointerEvent) => void;
  private readonly boundPointerUp: () => void;
  private readonly boundPointerLockChange: () => void;
  private readonly boundContextMenu: (event: Event) => void;

  constructor(options: GaziEngineOptions) {
    this.container = options.container;
    this.handlers = options.handlers;
    this.quality = options.quality;
    this.profile = getQualityProfile(options.quality);
    this.reducedMotion = options.reducedMotion;
    this.debugEnabled = options.debugEnabled ?? false;
    this.sensitivity = this.clampSensitivity(options.sensitivity ?? DEFAULT_SENSITIVITY);
    this.audio = options.audio ?? new AudioSystem();
    this.ownsAudio = options.audio === undefined;

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      throw new Error(
        `WebGL başlatılamadı: ${error instanceof Error ? error.message : "bilinmeyen hata"}`,
      );
    }

    this.basePixelRatio = Math.min(window.devicePixelRatio, this.profile.pixelRatioCap);
    this.renderer.setPixelRatio(this.basePixelRatio * this.resolutionScale);
    this.renderer.setSize(this.container.clientWidth || 800, this.container.clientHeight || 600);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Restrained exposure: the reference value was tested against the scene
    // materials and lights below instead of raising light intensities.
    this.renderer.toneMappingExposure = 0.85;
    this.renderer.shadowMap.enabled = this.profile.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "gazi-canvas";
    this.renderer.domElement.setAttribute("aria-label", "3 boyutlu müze sahnesi");
    this.renderer.domElement.tabIndex = 0;
    this.container.appendChild(this.renderer.domElement);
    this.rendererName = this.detectRendererName();

    this.camera = new THREE.PerspectiveCamera(
      WORLD.fov,
      (this.container.clientWidth || 800) / (this.container.clientHeight || 600),
      0.1,
      400,
    );
    this.camera.rotation.order = "YXZ";

    this.scene.fog = new THREE.FogExp2("#ded7c2", 0.0055);
    this.scene.background = new THREE.Color("#e6dfcc");

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envTarget.texture;
    this.scene.environmentIntensity = 0.3;
    pmrem.dispose();

    this.materials = new MaterialsLibrary(this.profile.anisotropy);

    const building = new BuildingBuilder(this.materials).build();
    this.scene.add(building);

    const interior = new InteriorBuilder(this.materials);
    const interiorGroup = interior.build();
    this.scene.add(interiorGroup);

    this.lighting = new LightingRig(this.scene, this.profile, options.timeOfDay);
    this.lighting.setTimeOfDay(options.timeOfDay, this.scene);

    this.interaction = new InteractionSystem(
      this.scene,
      allHotspots,
      this.materials,
      interior.getInteractiveFrames(),
    );
    this.interaction.setCompleted(options.completedHotspotIds);
    this.interaction.setGuidance(options.guidanceStop ?? null);

    // Collect walkable floor meshes for click-to-walk targets.
    for (const root of [building, interiorGroup]) {
      root.traverse((child) => {
        if (child.userData.walkable === true) {
          this.walkableMeshes.push(child);
        }
      });
    }

    const solver = new CollisionSolver(WORLD.colliders, WORLD.circleColliders, WORLD.playerRadius);
    this.player = new PlayerController({
      camera: this.camera,
      solver,
      start: { x: WORLD.start.x, z: WORLD.start.z, yaw: WORLD.start.yaw, pitch: WORLD.start.pitch },
      onStep: () => this.audio.footstep(),
    });
    this.player.setSensitivity(this.sensitivity);

    // PointerLockControls owns the camera rotation while the pointer is locked.
    this.pointerControls = new PointerLockControls(this.camera, this.renderer.domElement);
    this.pointerControls.pointerSpeed = this.sensitivity;
    // Keep PointerLockControls' pitch clamp aligned with PlayerController so
    // the camera never snaps when the controller syncs each frame.
    this.pointerControls.minPolarAngle = Math.PI / 2 - 1.45;
    this.pointerControls.maxPolarAngle = Math.PI / 2 + 1.45;

    this.post = new PostProcessing(this.renderer, this.scene, this.camera, this.profile);

    this.boundKeyDown = (event) => this.onKeyDown(event);
    this.boundKeyUp = (event) => this.onKeyUp(event);
    this.boundPointerDown = (event) => this.onPointerDown(event);
    this.boundPointerMove = (event) => this.onPointerMove(event);
    this.boundPointerUp = () => {
      this.input.dragging = false;
    };
    this.boundPointerLockChange = () => this.onPointerLockChange();
    this.boundContextMenu = (event) => event.preventDefault();

    window.addEventListener("keydown", this.boundKeyDown);
    window.addEventListener("keyup", this.boundKeyUp);
    window.addEventListener("blur", this.boundPointerUp);
    document.addEventListener("visibilitychange", this.boundPointerUp);
    this.renderer.domElement.addEventListener("pointerdown", this.boundPointerDown);
    window.addEventListener("pointermove", this.boundPointerMove);
    window.addEventListener("pointerup", this.boundPointerUp);
    document.addEventListener("pointerlockchange", this.boundPointerLockChange);
    this.renderer.domElement.addEventListener("contextmenu", this.boundContextMenu);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);

    this.clock.start();
    this.handlers.onReady();
    this.loop();
  }

  // --- public API ---------------------------------------------------------

  getAudio(): AudioSystem {
    return this.audio;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.player.clearKeys();
      this.player.cancelWalkTarget();
      this.input.dragging = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
    }
  }

  setQuality(quality: QualityLevel): void {
    this.quality = quality;
    this.profile = getQualityProfile(quality);
    this.basePixelRatio = Math.min(window.devicePixelRatio, this.profile.pixelRatioCap);
    this.renderer.setPixelRatio(this.basePixelRatio * this.resolutionScale);
    this.renderer.shadowMap.enabled = this.profile.shadows;
    this.renderer.shadowMap.needsUpdate = true;
    this.lighting.applyQuality(this.profile);
    this.post.applyProfile(this.profile);
    this.resize();
  }

  getQuality(): QualityLevel {
    return this.quality;
  }

  setTimeOfDay(timeOfDay: TimeOfDay): void {
    this.lighting.setTimeOfDay(timeOfDay, this.scene);
  }

  setCompleted(ids: string[]): void {
    this.interaction.setCompleted(ids);
  }

  setGuidanceTarget(stop: EpisodeStop | null): void {
    this.interaction.setGuidance(stop);
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  setSensitivity(value: number): void {
    this.sensitivity = this.clampSensitivity(value);
    this.player.setSensitivity(this.sensitivity);
    this.pointerControls.pointerSpeed = this.sensitivity;
  }

  getSensitivity(): number {
    return this.sensitivity;
  }

  setDebugEnabled(enabled: boolean): void {
    this.debugEnabled = enabled;
    if (enabled) {
      this.emitDebugSnapshot();
    }
  }

  retryArtwork(artworkId: string): boolean {
    return this.materials.retryArtwork(artworkId);
  }

  getArtworkStatus(artworkId: string) {
    return this.materials.getArtworkStatus(artworkId);
  }

  getArtworkError(artworkId: string): string | null {
    return this.materials.getArtworkError(artworkId);
  }

  isArtworkAspectOk(artworkId: string): boolean | null {
    return this.materials.isArtworkAspectOk(artworkId);
  }

  getArtworkActualAspect(artworkId: string): number | null {
    return this.materials.getArtworkActualAspect(artworkId);
  }

  /** Real engine snapshot consumed by the dev-only ?debugAssets=1 panel. */
  getDebugSnapshot(): DebugSnapshot {
    const artworks = this.materials.getArtworkDiagnostics();
    let loaded = 0;
    let failed = 0;
    let pending = 0;
    for (const artwork of artworks) {
      if (artwork.status === "loaded") loaded += 1;
      else if (artwork.status === "failed") failed += 1;
      else pending += 1;
    }
    return {
      rendererName: this.rendererName,
      fps: Math.round(this.fps),
      activeMission: EPISODE.chapterLabel,
      pointerLocked: this.pointerLocked,
      artworks,
      summary: { total: artworks.length, loaded, failed, pending },
    };
  }

  isPointerLocked(): boolean {
    return this.pointerLocked;
  }

  /** Timestamp of the last pointer-lock release, used to avoid opening the menu on the same Esc. */
  getLastPointerUnlockAt(): number {
    return this.lastPointerUnlockAt;
  }

  setVirtualMove(x: number, y: number): void {
    this.player.setVirtualMove(x, y);
  }

  applyLookDelta(dx: number, dy: number): void {
    this.player.applyLookDelta(dx, dy);
  }

  lookUp(): void {
    this.player.lookUp();
  }

  lookAt(x: number, z: number): void {
    this.player.lookTowards(x, z);
  }

  triggerInteraction(): void {
    if (this.paused) {
      return;
    }
    const id = this.interaction.raycast(this.raycasterFromCamera()) ?? this.near?.id;
    if (id) {
      this.handlers.onInteract(id);
    }
  }

  getPose(): PlayerPose {
    return this.player.getPose();
  }

  async startPathTracing(): Promise<boolean> {
    if (!this.handlers.onPathTraceStatus) {
      return false;
    }
    this.player.clearKeys();
    return this.pathTracing.start(
      this.renderer,
      this.scene,
      this.camera,
      (status) => this.handlers.onPathTraceStatus?.(status),
    );
  }

  stopPathTracing(): void {
    this.pathTracing.stop((status) => this.handlers.onPathTraceStatus?.(status));
  }

  isPathTracing(): boolean {
    return this.pathTracing.isActive;
  }

  // --- input --------------------------------------------------------------

  private clampSensitivity(value: number): number {
    if (!Number.isFinite(value)) return DEFAULT_SENSITIVITY;
    return Math.max(0.3, Math.min(2, value));
  }

  private detectRendererName(): string {
    try {
      const gl = this.renderer.getContext();
      const extension = gl.getExtension("WEBGL_debug_renderer_info");
      const raw = extension
        ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER);
      return `WebGL · ${String(raw)}`;
    } catch {
      return "WebGL";
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (event.target instanceof HTMLElement) {
      const tag = event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target.isContentEditable) {
        return;
      }
    }
    if (this.paused) {
      return;
    }
    if (event.code === "KeyE") {
      if (!event.repeat) {
        event.preventDefault();
        this.triggerInteraction();
      }
      return;
    }
    this.player.setKey(event.code, true);
  }

  private onKeyUp(event: KeyboardEvent): void {
    this.player.setKey(event.code, false);
  }

  private onPointerLockChange(): void {
    // PointerLockControls registers its own listener first and updates its
    // isLocked flag; document.pointerLockElement is the ground truth.
    const locked = document.pointerLockElement === this.renderer.domElement;
    if (locked === this.pointerLocked) {
      return;
    }
    this.pointerLocked = locked;
    this.input.dragging = false;
    if (locked) {
      if (this.paused) {
        document.exitPointerLock();
      }
    } else {
      this.lastPointerUnlockAt = performance.now();
      // Re-sync the controller with whatever direction the camera has now.
      this.player.syncFromCamera();
    }
  }

  private requestPointerLock(): void {
    if (this.paused || this.pointerLocked) {
      return;
    }
    const canvas = this.renderer.domElement as HTMLCanvasElement;
    try {
      const request = canvas.requestPointerLock as
        | ((options?: { unadjustedMovement?: boolean }) => Promise<void> | void)
        | undefined;
      if (!request) return;
      const result = request.call(canvas, { unadjustedMovement: false });
      if (result && typeof (result as Promise<void>).catch === "function") {
        (result as Promise<void>).catch(() => {
          // Pointer lock rejected (headless, embedded, permissions). The
          // drag-to-look fallback keeps working.
        });
      }
    } catch {
      // Older implementations throw synchronously or reject the options bag;
      // retry without options once.
      try {
        canvas.requestPointerLock?.();
      } catch {
        // Drag fallback remains available.
      }
    }
  }

  private onPointerDown(event: PointerEvent): void {
    if (this.paused) {
      return;
    }
    if (event.pointerType === "mouse" && event.button === 2) {
      // Right button never interacts or locks.
      return;
    }
    this.input.dragging = true;
    this.input.lastX = event.clientX;
    this.input.lastY = event.clientY;

    if (event.pointerType === "mouse") {
      if (this.pointerLocked) {
        // Pointer is captured: a click targets the crosshair.
        this.handleClickCenter();
        return;
      }
      const interacted = this.handleClick(event.clientX, event.clientY);
      if (!interacted) {
        this.requestPointerLock();
      }
      return;
    }
    // Touch: a tap on the 3D canvas interacts when it hits something.
    this.handleClick(event.clientX, event.clientY);
  }

  private handleClickCenter(): void {
    const hotspotId = this.interaction.raycast(this.raycasterFromCamera());
    if (hotspotId) {
      this.handlers.onInteract(hotspotId);
    }
  }

  private onPointerMove(event: PointerEvent): void {
    if (this.paused) {
      return;
    }
    // While locked, PointerLockControls already applied the mouse delta to
    // the camera; PlayerController syncs from the camera on the next frame.
    if (this.pointerLocked && event.pointerType === "mouse") {
      return;
    }
    if (!this.input.dragging) {
      return;
    }
    const dx = event.clientX - this.input.lastX;
    const dy = event.clientY - this.input.lastY;
    this.input.lastX = event.clientX;
    this.input.lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 1) {
      this.player.applyLookDelta(dx, dy);
    }
  }

  /** Returns true when a hotspot was activated (and a panel will open). */
  private handleClick(clientX: number, clientY: number): boolean {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return false;
    }
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hotspotId = this.interaction.raycast(this.raycaster);
    if (hotspotId) {
      this.handlers.onInteract(hotspotId);
      return true;
    }
    if (this.walkableMeshes.length > 0) {
      const hits = this.raycaster.intersectObjects(this.walkableMeshes, false);
      if (hits.length > 0) {
        const point = hits[0].point;
        this.player.setWalkTarget(point.x, point.z);
      }
    }
    return false;
  }

  private raycasterFromCamera(): THREE.Raycaster {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    this.raycaster.far = 9;
    return this.raycaster;
  }

  // --- loop ---------------------------------------------------------------

  private loop = (): void => {
    if (this.disposed) {
      return;
    }
    this.frameHandle = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.elapsed += dt;

    if (!this.paused && !this.pathTracing.isActive) {
      if (this.pointerLocked) {
        // PointerLockControls rotated the camera on mousemove this frame.
        this.player.syncFromCamera();
      }
      this.player.update(dt, this.reducedMotion);
    }
    const pose = this.player.getPose();
    this.interaction.update(this.elapsed, this.reducedMotion, pose);

    this.updateFps(dt);
    this.updateProximity();
    this.updateZone();
    this.updatePose(dt);
    this.updateAdaptiveResolution(dt);
    this.updateDebugSnapshot(dt);

    if (this.pathTracing.isActive) {
      this.pathTracing.renderSample((status) => this.handlers.onPathTraceStatus?.(status));
    } else {
      this.post.render(dt);
    }
  };

  private emitDebugSnapshot(): void {
    this.handlers.onDebugSnapshot?.(this.getDebugSnapshot());
  }

  private updateDebugSnapshot(dt: number): void {
    if (!this.debugEnabled) {
      return;
    }
    this.debugTimer += dt;
    if (this.debugTimer >= DEBUG_SNAPSHOT_INTERVAL) {
      this.debugTimer = 0;
      this.emitDebugSnapshot();
    }
  }

  private updateFps(dt: number): void {
    this.fpsAccumulator += dt;
    this.fpsFrames += 1;
    if (this.fpsAccumulator >= 0.5) {
      this.fps = this.fpsFrames / this.fpsAccumulator;
      this.fpsAccumulator = 0;
      this.fpsFrames = 0;
      this.lastFpsReport += 0.5;
      if (this.lastFpsReport >= 0.5) {
        this.handlers.onFps?.(this.fps);
        this.lastFpsReport = 0;
      }
    }
  }

  private updateProximity(): void {
    if (this.paused) {
      return;
    }
    if (this.elapsed - this.lastNearCheck < 0.12) {
      return;
    }
    this.lastNearCheck = this.elapsed;
    const pose = this.player.getPose();
    const near = this.interaction.findNearest(pose.x, pose.z, pose.yaw);
    if (near?.id !== this.near?.id) {
      this.near = near;
      this.handlers.onNearChange(near);
    }
  }

  private updateZone(): void {
    if (this.elapsed - this.lastZoneCheck < 0.25) {
      return;
    }
    this.lastZoneCheck = this.elapsed;
    const pose = this.player.getPose();
    const zone = getZoneAt(pose.x, pose.z);
    if (zone !== this.zone) {
      this.zone = zone;
      this.handlers.onZoneChange?.(zone);
    }
  }

  private updatePose(dt: number): void {
    this.lastPoseReport += dt;
    if (this.lastPoseReport >= 0.16) {
      this.lastPoseReport = 0;
      this.handlers.onPose?.(this.player.getPose());
    }
  }

  private updateAdaptiveResolution(dt: number): void {
    if (!this.profile.adaptive) {
      return;
    }
    const target = this.profile.targetFps;
    if (this.fps < target * 0.85) {
      this.lowFpsTime += dt;
      this.highFpsTime = 0;
    } else if (this.fps > target * 1.1) {
      this.highFpsTime += dt;
      this.lowFpsTime = 0;
    } else {
      this.lowFpsTime = 0;
      this.highFpsTime = 0;
    }
    if (this.lowFpsTime > 1.5 && this.resolutionScale > this.profile.minPixelRatio) {
      this.resolutionScale = Math.max(this.profile.minPixelRatio, this.resolutionScale - 0.1);
      this.applyResolutionScale();
      this.lowFpsTime = 0;
    } else if (this.highFpsTime > 3 && this.resolutionScale < 1) {
      this.resolutionScale = Math.min(1, this.resolutionScale + 0.05);
      this.applyResolutionScale();
      this.highFpsTime = 0;
    }
  }

  private applyResolutionScale(): void {
    this.renderer.setPixelRatio(this.basePixelRatio * this.resolutionScale);
    this.resize();
  }

  private resize(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) {
      return;
    }
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.post.setSize(width, height);
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    if (this.frameHandle !== null) {
      cancelAnimationFrame(this.frameHandle);
    }
    this.resizeObserver.disconnect();
    window.removeEventListener("keydown", this.boundKeyDown);
    window.removeEventListener("keyup", this.boundKeyUp);
    window.removeEventListener("blur", this.boundPointerUp);
    document.removeEventListener("visibilitychange", this.boundPointerUp);
    this.renderer.domElement.removeEventListener("pointerdown", this.boundPointerDown);
    window.removeEventListener("pointermove", this.boundPointerMove);
    window.removeEventListener("pointerup", this.boundPointerUp);
    document.removeEventListener("pointerlockchange", this.boundPointerLockChange);
    this.renderer.domElement.removeEventListener("contextmenu", this.boundContextMenu);
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.pointerControls.dispose();

    this.pathTracing.dispose();
    this.post.dispose();
    this.interaction.dispose();
    this.lighting.dispose();
    if (this.ownsAudio) {
      this.audio.dispose();
    }
    this.materials.dispose();

    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const material = object.material;
        if (Array.isArray(material)) {
          material.forEach((item) => item.dispose());
        } else if (!(material instanceof THREE.MeshStandardMaterial) || !material.userData.shared) {
          material.dispose();
        }
      }
    });
    this.scene.clear();
    this.envTarget.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
