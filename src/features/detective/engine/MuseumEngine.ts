import * as THREE from "three";

import { caseExhibits, getExhibit } from "../data/case";
import type {
  ExhibitDefinition,
  ExhibitId,
  QualityLevel,
  StationStatus,
} from "../types";

export interface MuseumEngineHandlers {
  onReady?: () => void;
  onProgress?: (loaded: number, total: number) => void;
  onNearChange?: (stationId: ExhibitId | null) => void;
  onInteract?: (stationId: ExhibitId) => void;
}

export interface MuseumEngineOptions {
  container: HTMLElement;
  quality: QualityLevel;
  reducedMotion: boolean;
  initialStatuses: Record<ExhibitId, StationStatus>;
  handlers: MuseumEngineHandlers;
}

interface QualitySettings {
  maxPixelRatio: number;
  antialias: boolean;
  shadows: boolean;
  dustCount: number;
  shadowMapSize: number;
}

interface KeyMoveState {
  keys: Set<string>;
  virtualX: number;
  virtualY: number;
}

interface Collider {
  x: number;
  z: number;
  radius: number;
}

interface StationRuntime {
  exhibit: ExhibitDefinition;
  group: THREE.Group;
  ringMaterial: THREE.MeshStandardMaterial;
  marker: THREE.Mesh<THREE.OctahedronGeometry, THREE.MeshStandardMaterial>;
  markerBaseY: number;
  spotlight: THREE.SpotLight;
  plaqueCanvas: HTMLCanvasElement;
  plaqueTexture: THREE.CanvasTexture;
  status: StationStatus;
}

const QUALITY_SETTINGS: Record<QualityLevel, QualitySettings> = {
  low: {
    maxPixelRatio: 1,
    antialias: false,
    shadows: false,
    dustCount: 50,
    shadowMapSize: 512,
  },
  balanced: {
    maxPixelRatio: 1.5,
    antialias: true,
    shadows: false,
    dustCount: 120,
    shadowMapSize: 1024,
  },
  high: {
    maxPixelRatio: 2,
    antialias: true,
    shadows: true,
    dustCount: 220,
    shadowMapSize: 1024,
  },
};

const ROOM = {
  halfWidth: 17,
  backWallZ: -10,
  frontWallZ: 24,
  height: 8,
  artCenterY: 3.35,
  plaqueY: 1.14,
};

const PLAYER_BOUNDS = {
  minX: -14.4,
  maxX: 14.4,
  minZ: -7.9,
  maxZ: 8.6,
};

const WALK_SPEED = 4.4;
const RUN_SPEED = 6.6;
const NEAR_RADIUS = 2.25;
const NEAR_EXIT_RADIUS = 2.75;
const COLOR_LOCKED = 0xf2b544;
const COLOR_INVESTIGATED = 0x4fd1c5;
const COLOR_SOLVED = 0x7ee0a0;

const MOVEMENT_CODES = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "ShiftRight",
]);

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) {
    state += 2147483646;
  }
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function makeCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D context is unavailable");
  }
  return { canvas, context };
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D, width: number, height: number) => void,
): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(width, height);
  draw(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createWoodTexture(): THREE.CanvasTexture {
  const random = seededRandom(4107);
  return makeCanvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#3a2a1f";
    context.fillRect(0, 0, width, height);

    const plankCount = 8;
    const plankHeight = height / plankCount;
    for (let index = 0; index < plankCount; index += 1) {
      const y = index * plankHeight;
      const tone = 44 + Math.floor(random() * 22);
      context.fillStyle = `rgb(${tone + 14}, ${tone}, ${Math.floor(tone * 0.72)})`;
      context.fillRect(0, y, width, plankHeight - 2);
      context.fillStyle = "rgba(12, 8, 5, 0.55)";
      context.fillRect(0, y + plankHeight - 2, width, 2);

      const seamX = Math.floor(random() * width);
      context.fillRect(seamX, y, 2, plankHeight - 2);

      for (let grain = 0; grain < 6; grain += 1) {
        const grainY = y + 6 + random() * (plankHeight - 12);
        context.strokeStyle = `rgba(20, 12, 7, ${0.05 + random() * 0.08})`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(0, grainY);
        context.bezierCurveTo(
          width * 0.33,
          grainY + (random() - 0.5) * 8,
          width * 0.66,
          grainY + (random() - 0.5) * 8,
          width,
          grainY + (random() - 0.5) * 5,
        );
        context.stroke();
      }
    }
  });
}

function createCarpetTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 256, (context, width, height) => {
    context.fillStyle = "#451a21";
    context.fillRect(0, 0, width, height);

    context.strokeStyle = "#c7a25e";
    context.lineWidth = 7;
    context.strokeRect(16, 16, width - 32, height - 32);
    context.lineWidth = 2;
    context.strokeStyle = "rgba(199, 162, 94, 0.65)";
    context.strokeRect(30, 30, width - 60, height - 60);

    context.strokeStyle = "rgba(199, 162, 94, 0.16)";
    context.lineWidth = 1.5;
    for (let x = -height; x < width + height; x += 64) {
      context.beginPath();
      context.moveTo(x, 40);
      context.lineTo(x + height - 80, height - 40);
      context.stroke();
      context.beginPath();
      context.moveTo(x + height - 80, 40);
      context.lineTo(x, height - 40);
      context.stroke();
    }

    for (let x = 96; x < width; x += 128) {
      context.fillStyle = "rgba(224, 188, 116, 0.2)";
      context.beginPath();
      context.arc(x, height / 2, 5, 0, Math.PI * 2);
      context.fill();
    }
  });
}

function createWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (context, width, height) => {
    context.fillStyle = "#1a2537";
    context.fillRect(0, 0, width, height);
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.04)");
    gradient.addColorStop(0.5, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.14)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  });
}

function createFallbackTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (context, width, height) => {
    context.fillStyle = "#1f2937";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#b08d57";
    context.lineWidth = 4;
    context.strokeRect(8, 8, width - 16, height - 16);
    context.fillStyle = "#e8dcc2";
    context.font = "600 20px Georgia, serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("Görsel", width / 2, height / 2 - 14);
    context.fillText("yüklenemedi", width / 2, height / 2 + 14);
  });
}

function drawCenteredText(
  context: CanvasRenderingContext2D,
  text: string,
  y: number,
  font: string,
  color: string,
  maxWidth: number,
): void {
  let size = Number.parseInt(/(\d+)px/.exec(font)?.[1] ?? "24", 10);
  let resolvedFont = font;
  context.font = resolvedFont;
  while (context.measureText(text).width > maxWidth && size > 12) {
    size -= 1;
    resolvedFont = font.replace(/\d+px/, `${size}px`);
    context.font = resolvedFont;
  }
  context.fillStyle = color;
  context.fillText(text, context.canvas.width / 2, y);
}

function drawPlaque(
  canvas: HTMLCanvasElement,
  exhibit: ExhibitDefinition,
  status: StationStatus,
): void {
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);

  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#1c1710");
  background.addColorStop(1, "#0d0b08");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "#b08d57";
  context.lineWidth = 5;
  context.strokeRect(8, 8, width - 16, height - 16);
  context.strokeStyle = "rgba(176, 141, 87, 0.35)";
  context.lineWidth = 1.5;
  context.strokeRect(18, 18, width - 36, height - 36);

  context.textAlign = "center";
  context.textBaseline = "middle";

  if (status === "solved") {
    context.fillStyle = "#7ee0a0";
    context.font = "600 19px Georgia, serif";
    context.fillText("DOSYA ÇÖZÜLDÜ", width / 2, 38);
    drawCenteredText(
      context,
      exhibit.title,
      78,
      "700 34px Georgia, serif",
      "#f4e7c8",
      width - 64,
    );
    drawCenteredText(
      context,
      `${exhibit.artist} · ${exhibit.year}`,
      114,
      "500 22px Georgia, serif",
      "#d4b872",
      width - 64,
    );
    drawCenteredText(
      context,
      exhibit.eraLabel,
      142,
      "500 18px sans-serif",
      "#9fb0c7",
      width - 64,
    );
    return;
  }

  const accent = status === "investigated" ? "#4fd1c5" : "#f2b544";
  context.fillStyle = "#c8bda6";
  context.font = "600 18px Georgia, serif";
  context.fillText(exhibit.caseNumber, width / 2, 38);
  drawCenteredText(
    context,
    status === "investigated" ? "KANIT TOPLANDI" : "KÜNYE KAYIP",
    80,
    "700 34px Georgia, serif",
    accent,
    width - 56,
  );
  drawCenteredText(
    context,
    status === "investigated" ? "Şimdi çıkarımını yap" : "İpucu için eseri incele",
    124,
    "500 22px sans-serif",
    "#b8c4d6",
    width - 56,
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function suspend(value: number, rate: number, delta: number): number {
  return 1 - Math.exp(-rate * delta);
}

function smoothAngle(current: number, target: number, t: number): number {
  let delta = (target - current) % (Math.PI * 2);
  if (delta > Math.PI) {
    delta -= Math.PI * 2;
  } else if (delta < -Math.PI) {
    delta += Math.PI * 2;
  }
  return current + delta * clamp(t, 0, 1);
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

function isButtonLike(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return ["BUTTON", "A", "INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export class MuseumEngine {
  private readonly container: HTMLElement;
  private readonly qualitySettings: QualitySettings;
  private readonly reducedMotion: boolean;
  private readonly handlers: MuseumEngineHandlers;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private lastFrameTime: number | null = null;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();

  private readonly stations = new Map<ExhibitId, StationRuntime>();
  private readonly stationHitMeshes: THREE.Object3D[] = [];
  private readonly colliders: Collider[] = [];
  private readonly keyState: KeyMoveState = { keys: new Set(), virtualX: 0, virtualY: 0 };

  private readonly player = new THREE.Group();
  private readonly avatarRig = new THREE.Group();
  private readonly leftLeg = new THREE.Group();
  private readonly rightLeg = new THREE.Group();
  private readonly magnifier = new THREE.Group();
  private readonly moveIndicator: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly floorMesh: THREE.Mesh;

  private dust: THREE.Points | null = null;
  private dustBasePositions: Float32Array | null = null;
  private dustSeed: number[] = [];

  private readonly velocity = new THREE.Vector3();
  private moveTarget: THREE.Vector3 | null = null;
  private pendingStation: ExhibitId | null = null;
  private nearStationId: ExhibitId | null = null;
  private facingYaw = Math.PI;
  private walkPhase = 0;
  private elapsed = 0;

  private readonly cameraTarget = new THREE.Vector3(0, 2.55, -4.2);
  private readonly desiredCameraPosition = new THREE.Vector3();
  private readonly desiredCameraTarget = new THREE.Vector3();

  private paused = false;
  private disposed = false;
  private loopHandle: number | null = null;
  private readySignaled = false;
  private readyTimeout: number | null = null;
  private texturesLoaded = 0;
  private width = 1;
  private height = 1;

  private readonly resizeObserver: ResizeObserver;
  private pointerStart: { x: number; y: number; time: number; id: number } | null = null;

  constructor(options: MuseumEngineOptions) {
    this.container = options.container;
    this.qualitySettings = QUALITY_SETTINGS[options.quality];
    this.reducedMotion = options.reducedMotion;
    this.handlers = options.handlers;

    this.width = Math.max(1, this.container.clientWidth || window.innerWidth);
    this.height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: this.qualitySettings.antialias,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, this.qualitySettings.maxPixelRatio),
    );
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = this.qualitySettings.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.touchAction = "none";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060a12);
    this.scene.fog = new THREE.Fog(0x060a12, 34, 68);

    this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 90);
    this.camera.position.set(0, 5.4, 13);
    this.camera.lookAt(this.cameraTarget);

    this.floorMesh = this.buildEnvironment();
    this.buildStations(options.initialStatuses);
    this.buildPlayer();
    this.buildAtmosphere();

    this.moveIndicator = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.3, 28),
      new THREE.MeshBasicMaterial({
        color: 0x9bd4ff,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.moveIndicator.rotation.x = -Math.PI / 2;
    this.moveIndicator.position.y = 0.04;
    this.moveIndicator.visible = false;
    this.scene.add(this.moveIndicator);

    this.bindEvents();
    this.resize();

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });
    this.resizeObserver.observe(this.container);

    this.updateCamera(1, true);
    this.renderer.render(this.scene, this.camera);

    this.readyTimeout = window.setTimeout(() => {
      this.signalReady();
    }, 9000);

    this.lastFrameTime = performance.now();
    if (!this.paused) {
      this.loopHandle = requestAnimationFrame(this.frame);
    }
  }

  public setPaused(paused: boolean): void {
    if (this.disposed || this.paused === paused) {
      return;
    }
    this.paused = paused;
    if (paused) {
      this.stopLoop();
      this.keyState.keys.clear();
      this.keyState.virtualX = 0;
      this.keyState.virtualY = 0;
      this.velocity.set(0, 0, 0);
      this.renderer.render(this.scene, this.camera);
    } else if (!document.hidden) {
      this.resumeLoop();
    }
  }

  public setVirtualMove(x: number, y: number): void {
    this.keyState.virtualX = clamp(x, -1, 1);
    this.keyState.virtualY = clamp(y, -1, 1);
  }

  public setStationStatuses(statuses: Record<ExhibitId, StationStatus>): void {
    if (this.disposed) {
      return;
    }
    for (const station of this.stations.values()) {
      const nextStatus = statuses[station.exhibit.id];
      if (nextStatus && nextStatus !== station.status) {
        this.applyStationStatus(station, nextStatus);
      }
    }
  }

  public triggerNearInteraction(): void {
    if (this.disposed || this.paused || !this.nearStationId) {
      return;
    }
    this.emitInteract(this.nearStationId);
  }

  public dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.stopLoop();
    if (this.readyTimeout !== null) {
      window.clearTimeout(this.readyTimeout);
      this.readyTimeout = null;
    }
    this.unbindEvents();
    this.resizeObserver.disconnect();

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) {
        geometries.add(mesh.geometry);
      }
      const materialValue = mesh.material as THREE.Material | THREE.Material[] | undefined;
      const list = Array.isArray(materialValue)
        ? materialValue
        : materialValue
          ? [materialValue]
          : [];
      for (const material of list) {
        materials.add(material);
        const record = material as unknown as Record<string, unknown>;
        for (const key of ["map", "emissiveMap", "alphaMap", "normalMap", "roughnessMap"]) {
          const value = record[key];
          if (value instanceof THREE.Texture) {
            textures.add(value);
          }
        }
      }
    });

    textures.forEach((texture) => texture.dispose());
    materials.forEach((material) => material.dispose());
    geometries.forEach((geometry) => geometry.dispose());

    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private signalReady(): void {
    if (this.readySignaled || this.disposed) {
      return;
    }
    this.readySignaled = true;
    if (this.readyTimeout !== null) {
      window.clearTimeout(this.readyTimeout);
      this.readyTimeout = null;
    }
    this.handlers.onReady?.();
  }

  private stopLoop(): void {
    if (this.loopHandle !== null) {
      cancelAnimationFrame(this.loopHandle);
      this.loopHandle = null;
    }
  }

  private resumeLoop(): void {
    if (this.loopHandle !== null || this.disposed || this.paused) {
      return;
    }
    this.lastFrameTime = performance.now();
    this.loopHandle = requestAnimationFrame(this.frame);
  }

  private bindEvents(): void {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
    document.addEventListener("visibilitychange", this.handleVisibility);
    const canvas = this.renderer.domElement;
    canvas.addEventListener("pointerdown", this.handlePointerDown);
    canvas.addEventListener("pointerup", this.handlePointerUp);
    canvas.addEventListener("pointercancel", this.handlePointerCancel);
  }

  private unbindEvents(): void {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
    document.removeEventListener("visibilitychange", this.handleVisibility);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointerdown", this.handlePointerDown);
    canvas.removeEventListener("pointerup", this.handlePointerUp);
    canvas.removeEventListener("pointercancel", this.handlePointerCancel);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (this.paused || this.disposed || isTypingTarget(event.target)) {
      return;
    }

    const code = event.code;
    const isActivationKey =
      code === "Enter" || code === "Space" || code === "NumpadEnter";
    if (isActivationKey && isButtonLike(event.target)) {
      return;
    }

    if (MOVEMENT_CODES.has(code) || code === "Space") {
      event.preventDefault();
    }

    this.keyState.keys.add(code);

    if (isActivationKey || code === "KeyE") {
      if (!event.repeat && this.nearStationId) {
        this.emitInteract(this.nearStationId);
      }
    }
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.keyState.keys.delete(event.code);
  };

  private handleBlur = (): void => {
    this.keyState.keys.clear();
    this.keyState.virtualX = 0;
    this.keyState.virtualY = 0;
  };

  private handleVisibility = (): void => {
    if (document.hidden) {
      this.stopLoop();
    } else if (!this.paused) {
      this.resumeLoop();
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    if (this.paused || this.disposed || !event.isPrimary) {
      return;
    }
    this.pointerStart = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      id: event.pointerId,
    };
  };

  private handlePointerCancel = (): void => {
    this.pointerStart = null;
  };

  private handlePointerUp = (event: PointerEvent): void => {
    const start = this.pointerStart;
    this.pointerStart = null;
    if (this.paused || this.disposed || !start || start.id !== event.pointerId) {
      return;
    }
    const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    const elapsed = performance.now() - start.time;
    if (distance > 12 || elapsed > 700) {
      return;
    }
    this.handleTap(event.clientX, event.clientY);
  };

  private handleTap(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const stationHits = this.raycaster.intersectObjects(this.stationHitMeshes, false);
    if (stationHits.length > 0) {
      const stationId = stationHits[0].object.userData.stationId as ExhibitId | undefined;
      if (stationId) {
        this.approachStation(stationId);
        return;
      }
    }

    const floorHits = this.raycaster.intersectObject(this.floorMesh, false);
    if (floorHits.length > 0) {
      const point = floorHits[0].point;
      this.setMoveTarget(point.x, point.z);
      this.pendingStation = null;
    }
  }

  private resize(): void {
    if (this.disposed) {
      return;
    }
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    const changed = width !== this.width || height !== this.height;
    this.width = width;
    this.height = height;
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, this.qualitySettings.maxPixelRatio),
    );
    this.renderer.setSize(width, height, false);
    if (!changed) {
      return;
    }
    this.updateCamera(1, true);
    this.renderer.render(this.scene, this.camera);
  }

  private approachStation(stationId: ExhibitId): void {
    const exhibit = getExhibit(stationId);
    const approach = new THREE.Vector3(exhibit.station.x, 0, exhibit.station.interactZ);
    const dx = this.player.position.x - approach.x;
    const dz = this.player.position.z - approach.z;
    const currentDistance = Math.hypot(dx, dz);
    if (currentDistance <= NEAR_RADIUS) {
      this.pendingStation = null;
      this.moveTarget = null;
      this.moveIndicator.visible = false;
      this.emitInteract(stationId);
      return;
    }
    this.pendingStation = stationId;
    this.setMoveTarget(approach.x, approach.z);
  }

  private setMoveTarget(x: number, z: number): void {
    const clampedX = clamp(x, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
    const clampedZ = clamp(z, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ);
    const adjusted = this.resolveColliders(clampedX, clampedZ, 0.4);
    this.moveTarget = new THREE.Vector3(adjusted.x, 0, adjusted.z);
    this.moveIndicator.position.set(adjusted.x, 0.04, adjusted.z);
    this.moveIndicator.visible = true;
  }

  private emitInteract(stationId: ExhibitId): void {
    if (this.disposed) {
      return;
    }
    this.pendingStation = null;
    this.moveTarget = null;
    this.moveIndicator.visible = false;
    this.handlers.onInteract?.(stationId);
  }

  private frame = (): void => {
    this.loopHandle = null;
    if (this.disposed || this.paused) {
      return;
    }
    const now = performance.now();
    const delta =
      this.lastFrameTime === null
        ? 0.016
        : Math.min(Math.max((now - this.lastFrameTime) / 1000, 0), 0.05);
    this.lastFrameTime = now;
    this.update(delta);
    this.renderer.render(this.scene, this.camera);
    if (!this.disposed && !this.paused && !document.hidden) {
      this.loopHandle = requestAnimationFrame(this.frame);
    }
  };

  private update(delta: number): void {
    this.elapsed += delta;
    this.updatePlayer(delta);
    this.updateCamera(delta, false);
    this.updateStationsVisuals(delta);
    this.updateAtmosphere(delta);
  }

  private updatePlayer(delta: number): void {
    const keys = this.keyState.keys;
    let inputX = 0;
    let inputZ = 0;
    if (keys.has("KeyD") || keys.has("ArrowRight")) {
      inputX += 1;
    }
    if (keys.has("KeyA") || keys.has("ArrowLeft")) {
      inputX -= 1;
    }
    if (keys.has("KeyS") || keys.has("ArrowDown")) {
      inputZ += 1;
    }
    if (keys.has("KeyW") || keys.has("ArrowUp")) {
      inputZ -= 1;
    }
    inputX += this.keyState.virtualX;
    inputZ += this.keyState.virtualY;

    const inputLength = Math.hypot(inputX, inputZ);
    const hasKeyboardInput = inputLength > 0.05;
    if (hasKeyboardInput) {
      inputX /= Math.max(1, inputLength);
      inputZ /= Math.max(1, inputLength);
      this.moveTarget = null;
      this.pendingStation = null;
      this.moveIndicator.visible = false;
    }

    const desiredVelocity = new THREE.Vector3();
    if (hasKeyboardInput) {
      const running = keys.has("ShiftLeft") || keys.has("ShiftRight");
      const speed = running ? RUN_SPEED : WALK_SPEED;
      desiredVelocity.set(inputX * speed, 0, inputZ * speed);
    } else if (this.moveTarget) {
      const dx = this.moveTarget.x - this.player.position.x;
      const dz = this.moveTarget.z - this.player.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 0.14) {
        this.moveTarget = null;
        this.moveIndicator.visible = false;
      } else {
        const speed = WALK_SPEED * 1.08;
        desiredVelocity.set((dx / distance) * speed, 0, (dz / distance) * speed);
      }
    }

    const blend = suspend(1, 11, delta);
    this.velocity.x += (desiredVelocity.x - this.velocity.x) * blend;
    this.velocity.z += (desiredVelocity.z - this.velocity.z) * blend;
    if (Math.hypot(this.velocity.x, this.velocity.z) < 0.02 && desiredVelocity.lengthSq() === 0) {
      this.velocity.x = 0;
      this.velocity.z = 0;
    }

    const nextX = this.player.position.x + this.velocity.x * delta;
    const nextZ = this.player.position.z + this.velocity.z * delta;
    const resolved = this.resolveColliders(
      clamp(nextX, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX),
      clamp(nextZ, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ),
      0.42,
    );
    this.player.position.x = resolved.x;
    this.player.position.z = resolved.z;

    const currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (currentSpeed > 0.25) {
      const targetYaw = Math.atan2(this.velocity.x, this.velocity.z);
      this.facingYaw = smoothAngle(this.facingYaw, targetYaw, suspend(1, 13, delta));
    }
    this.player.rotation.y = this.facingYaw;

    const motion = clamp(currentSpeed / WALK_SPEED, 0, 1.4);
    if (this.reducedMotion) {
      this.avatarRig.position.y = 0;
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.magnifier.rotation.x = 0;
    } else {
      this.walkPhase += delta * (5.5 + currentSpeed * 1.5);
      const swing = Math.sin(this.walkPhase) * 0.55 * motion;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.avatarRig.position.y = Math.abs(Math.sin(this.walkPhase)) * 0.045 * motion;
      this.magnifier.rotation.x = Math.sin(this.walkPhase * 0.5) * 0.12 * motion;
    }

    if (this.moveTarget && this.moveIndicator.visible) {
      this.moveIndicator.rotation.z += delta * 1.4;
      const pulse = 1 + Math.sin(this.elapsed * 4) * 0.08;
      this.moveIndicator.scale.setScalar(pulse);
    }

    this.updateNearStation();
  }

  private updateNearStation(): void {
    let closest: ExhibitId | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const exhibit of caseExhibits) {
      const distance = Math.hypot(
        this.player.position.x - exhibit.station.x,
        this.player.position.z - exhibit.station.interactZ,
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = exhibit.id;
      }
    }

    let nextNear: ExhibitId | null = this.nearStationId;
    if (closest && closestDistance <= NEAR_RADIUS) {
      nextNear = closest;
    } else if (
      this.nearStationId &&
      closest &&
      closestDistance > NEAR_EXIT_RADIUS
    ) {
      nextNear = null;
    } else if (!closest && this.nearStationId) {
      nextNear = null;
    }

    if (nextNear !== this.nearStationId) {
      this.nearStationId = nextNear;
      this.handlers.onNearChange?.(nextNear);
    }

    if (
      this.pendingStation &&
      this.pendingStation === nextNear &&
      !this.moveTarget
    ) {
      const stationId = this.pendingStation;
      this.pendingStation = null;
      if (stationId) {
        this.emitInteract(stationId);
      }
    }
  }

  private resolveColliders(x: number, z: number, radius: number): { x: number; z: number } {
    let resolvedX = x;
    let resolvedZ = z;
    for (const collider of this.colliders) {
      const dx = resolvedX - collider.x;
      const dz = resolvedZ - collider.z;
      const minDistance = collider.radius + radius;
      const distance = Math.hypot(dx, dz);
      if (distance < minDistance && distance > 0.0001) {
        const push = (minDistance - distance) / distance;
        resolvedX += dx * push;
        resolvedZ += dz * push;
      }
    }
    return {
      x: clamp(resolvedX, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX),
      z: clamp(resolvedZ, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ),
    };
  }

  private updateCamera(delta: number, snap: boolean): void {
    const aspect = this.width / Math.max(1, this.height);
    const narrow = aspect < 0.85;
    const narrowFactor = clamp((0.85 - aspect) / 0.4, 0, 1);

    // Portrait screens need a wider vertical FOV instead of lifting the camera
    // above the ceiling (which would leave the player looking at its dark top face).
    const targetFov = narrow ? 50 + narrowFactor * 18 : 50;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    const followX = narrow ? 0.78 : 0.42;
    const baseY = narrow ? 5.9 + narrowFactor * 1.0 : 5.35;
    const baseZ = narrow ? 14.2 + narrowFactor * 8.2 : 10.8;
    const desiredZ = this.player.position.z * (narrow ? 0.22 : 0.35) + baseZ;

    this.desiredCameraPosition.set(
      clamp(this.player.position.x * followX, -12, 12),
      baseY,
      clamp(desiredZ, 0, narrow ? 23.2 : 30),
    );
    this.desiredCameraTarget.set(
      this.player.position.x * (narrow ? 0.68 : 0.2),
      narrow ? 2.65 : 2.5,
      narrow ? -4.8 : -4.2,
    );

    if (snap) {
      this.camera.position.copy(this.desiredCameraPosition);
      this.cameraTarget.copy(this.desiredCameraTarget);
    } else {
      const blend = suspend(1, this.reducedMotion ? 14 : 3.8, delta);
      this.camera.position.lerp(this.desiredCameraPosition, blend);
      this.cameraTarget.lerp(this.desiredCameraTarget, blend);
    }
    this.camera.lookAt(this.cameraTarget);
  }

  private updateStationsVisuals(delta: number): void {
    for (const station of this.stations.values()) {
      if (station.status === "solved" || !station.marker.visible) {
        continue;
      }
      station.marker.rotation.y += delta * 1.15;
      if (!this.reducedMotion) {
        station.marker.position.y =
          station.markerBaseY + Math.sin(this.elapsed * 2.1 + station.exhibit.order) * 0.09;
      }
    }
  }

  private updateAtmosphere(delta: number): void {
    if (!this.dust || !this.dustBasePositions || this.reducedMotion) {
      return;
    }
    const positions = this.dust.geometry.getAttribute("position") as THREE.BufferAttribute;
    const array = positions.array as Float32Array;
    for (let index = 0; index < this.dustSeed.length; index += 1) {
      const baseIndex = index * 3;
      const phase = this.dustSeed[index];
      array[baseIndex + 1] += delta * (0.05 + (phase % 0.08));
      if (array[baseIndex + 1] > ROOM.height - 0.4) {
        array[baseIndex + 1] = 0.4;
      }
      array[baseIndex] =
        this.dustBasePositions[baseIndex] + Math.sin(this.elapsed * 0.4 + phase) * 0.35;
      array[baseIndex + 2] =
        this.dustBasePositions[baseIndex + 2] + Math.cos(this.elapsed * 0.33 + phase) * 0.25;
    }
    positions.needsUpdate = true;
  }

  private rebuildDust(): void {
    if (this.dust) {
      this.scene.remove(this.dust);
      this.dust.geometry.dispose();
      const material = this.dust.material as THREE.Material;
      material.dispose();
      this.dust = null;
    }
    const count = this.qualitySettings.dustCount;
    const random = seededRandom(9217);
    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    this.dustSeed = [];
    for (let index = 0; index < count; index += 1) {
      const x = (random() - 0.5) * 30;
      const y = 0.5 + random() * 6.8;
      const z = -9 + random() * 15;
      const baseIndex = index * 3;
      positions[baseIndex] = x;
      positions[baseIndex + 1] = y;
      positions[baseIndex + 2] = z;
      basePositions[baseIndex] = x;
      basePositions[baseIndex + 1] = y;
      basePositions[baseIndex + 2] = z;
      this.dustSeed.push(random() * 10);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xffe7b3,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.dustBasePositions = basePositions;
    this.dust = new THREE.Points(geometry, material);
    this.scene.add(this.dust);
  }

  private buildAtmosphere(): void {
    this.rebuildDust();
  }

  private buildEnvironment(): THREE.Mesh {
    const roomCenterZ = (ROOM.backWallZ + ROOM.frontWallZ) / 2;
    const roomDepth = ROOM.frontWallZ - ROOM.backWallZ + 0.4;

    const woodTexture = createWoodTexture();
    woodTexture.wrapS = THREE.RepeatWrapping;
    woodTexture.wrapT = THREE.RepeatWrapping;
    woodTexture.repeat.set(7, 7);
    woodTexture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    const floorMaterial = new THREE.MeshStandardMaterial({
      map: woodTexture,
      color: 0xb9a28c,
      roughness: 0.66,
      metalness: 0.06,
    });
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM.halfWidth * 2, roomDepth + 4),
      floorMaterial,
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, roomCenterZ + 1);
    floor.receiveShadow = true;
    floor.name = "museum-floor";
    this.scene.add(floor);

    const carpetTexture = createCarpetTexture();
    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(27, 5.4),
      new THREE.MeshStandardMaterial({
        map: carpetTexture,
        roughness: 0.96,
        metalness: 0,
      }),
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.012, -6.8);
    carpet.receiveShadow = true;
    this.scene.add(carpet);

    const wallTexture = createWallTexture();
    wallTexture.wrapS = THREE.RepeatWrapping;
    wallTexture.wrapT = THREE.RepeatWrapping;
    wallTexture.repeat.set(6, 2);
    const wallMaterial = new THREE.MeshStandardMaterial({
      map: wallTexture,
      color: 0x9fb0c8,
      roughness: 0.92,
      metalness: 0.02,
    });

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM.halfWidth * 2 + 0.8, ROOM.height, 0.4),
      wallMaterial,
    );
    backWall.position.set(0, ROOM.height / 2, ROOM.backWallZ - 0.2);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const sideWallGeometry = new THREE.BoxGeometry(0.4, ROOM.height, roomDepth);
    for (const direction of [-1, 1]) {
      const sideWall = new THREE.Mesh(sideWallGeometry, wallMaterial);
      sideWall.position.set(
        direction * (ROOM.halfWidth + 0.2),
        ROOM.height / 2,
        roomCenterZ,
      );
      sideWall.receiveShadow = true;
      this.scene.add(sideWall);
    }

    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM.halfWidth * 2 + 0.8, ROOM.height, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x0d1420, roughness: 1 }),
    );
    frontWall.position.set(0, ROOM.height / 2, ROOM.frontWallZ + 0.2);
    this.scene.add(frontWall);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM.halfWidth * 2 + 0.8, 0.25, roomDepth),
      new THREE.MeshStandardMaterial({ color: 0x0a111c, roughness: 1 }),
    );
    ceiling.position.set(0, ROOM.height + 0.12, roomCenterZ);
    this.scene.add(ceiling);

    const beamMaterial = new THREE.MeshStandardMaterial({
      color: 0x101a29,
      roughness: 0.9,
    });
    for (const z of [-5.5, 0.5, 6.5, 12.5]) {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(ROOM.halfWidth * 2, 0.28, 0.38),
        beamMaterial,
      );
      beam.position.set(0, ROOM.height - 0.1, z);
      this.scene.add(beam);
    }

    // Wainscoting and gilded trim on the back wall.
    const wainscotMaterial = new THREE.MeshStandardMaterial({
      color: 0x111a29,
      roughness: 0.88,
    });
    const wainscot = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM.halfWidth * 2, 1.55, 0.1),
      wainscotMaterial,
    );
    wainscot.position.set(0, 0.775, ROOM.backWallZ + 0.03);
    wainscot.receiveShadow = true;
    this.scene.add(wainscot);

    const trimMaterial = new THREE.MeshStandardMaterial({
      color: 0xb08d57,
      roughness: 0.36,
      metalness: 0.72,
    });
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(ROOM.halfWidth * 2, 0.07, 0.14), trimMaterial);
    backTrim.position.set(0, 1.58, ROOM.backWallZ + 0.06);
    this.scene.add(backTrim);

    const sideTrimGeometry = new THREE.BoxGeometry(0.14, 0.07, roomDepth);
    for (const direction of [-1, 1]) {
      const trim = new THREE.Mesh(sideTrimGeometry, trimMaterial);
      trim.position.set(direction * (ROOM.halfWidth - 0.04), 1.58, roomCenterZ);
      this.scene.add(trim);
    }

    const panelMaterial = new THREE.MeshStandardMaterial({
      color: 0x131d2d,
      roughness: 0.86,
    });
    for (const x of [-10, 0, 10]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.6, 0.08), panelMaterial);
      panel.position.set(x, 3.95, ROOM.backWallZ + 0.035);
      this.scene.add(panel);
    }

    this.buildColumns(trimMaterial);
    this.buildBenches();
    this.buildPlants();
    this.buildLights(trimMaterial);

    return floor;
  }

  private buildColumns(trimMaterial: THREE.Material): void {
    const shaftMaterial = new THREE.MeshStandardMaterial({
      color: 0x35415a,
      roughness: 0.62,
      metalness: 0.08,
    });
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a2334,
      roughness: 0.8,
    });
    const shaftGeometry = new THREE.CylinderGeometry(0.42, 0.48, 6.4, 24);
    const baseGeometry = new THREE.CylinderGeometry(0.62, 0.68, 0.32, 24);
    const capitalGeometry = new THREE.BoxGeometry(1.18, 0.26, 1.18);

    for (const x of [-15.3, -5, 5, 15.3]) {
      const z = ROOM.backWallZ + 0.72;
      const base = new THREE.Mesh(baseGeometry, baseMaterial);
      base.position.set(x, 0.16, z);
      this.scene.add(base);

      const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
      shaft.position.set(x, 3.4, z);
      shaft.castShadow = this.qualitySettings.shadows;
      this.scene.add(shaft);

      const capital = new THREE.Mesh(capitalGeometry, baseMaterial);
      capital.position.set(x, 6.72, z);
      this.scene.add(capital);

      const capTrim = new THREE.Mesh(
        new THREE.BoxGeometry(1.24, 0.06, 1.24),
        trimMaterial,
      );
      capTrim.position.set(x, 6.58, z);
      this.scene.add(capTrim);

      const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 1.4), baseMaterial);
      top.position.set(x, 6.94, z);
      this.scene.add(top);
    }
  }

  private buildBenches(): void {
    const woodMaterial = new THREE.MeshStandardMaterial({
      color: 0x3c2a1c,
      roughness: 0.62,
      metalness: 0.08,
    });
    const cushionMaterial = new THREE.MeshStandardMaterial({
      color: 0x6b2632,
      roughness: 0.82,
    });

    for (const direction of [-1, 1]) {
      const bench = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.64), woodMaterial);
      seat.position.y = 0.52;
      seat.castShadow = this.qualitySettings.shadows;
      bench.add(seat);

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.54), cushionMaterial);
      cushion.position.y = 0.63;
      bench.add(cushion);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 0.12), woodMaterial);
      backrest.position.set(0, 0.98, -0.28);
      bench.add(backrest);

      const backCushion = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.46, 0.07), cushionMaterial);
      backCushion.position.set(0, 0.98, -0.2);
      bench.add(backCushion);

      for (const legX of [-1.05, 1.05]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.56), woodMaterial);
        leg.position.set(legX, 0.26, 0);
        bench.add(leg);
      }

      const x = direction * 13.9;
      const z = -1.4;
      bench.position.set(x, 0, z);
      bench.rotation.y = direction * Math.PI * 0.5;
      this.scene.add(bench);
      this.colliders.push({ x, z, radius: 1.45 });
    }
  }

  private buildPlants(): void {
    const potMaterial = new THREE.MeshStandardMaterial({
      color: 0x2d3442,
      roughness: 0.42,
      metalness: 0.35,
    });
    const foliageMaterial = new THREE.MeshStandardMaterial({
      color: 0x24523e,
      roughness: 0.9,
    });
    const random = seededRandom(3301);

    for (const direction of [-1, 1]) {
      const x = direction * 15.3;
      const z = 4.2;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.32, 0.75, 20), potMaterial);
      pot.position.set(x, 0.375, z);
      this.scene.add(pot);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 10), foliageMaterial);
      trunk.position.set(x, 1.35, z);
      this.scene.add(trunk);

      for (let index = 0; index < 5; index += 1) {
        const leaf = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.42 + random() * 0.18, 1),
          foliageMaterial,
        );
        leaf.position.set(
          x + (random() - 0.5) * 0.7,
          2.0 + random() * 0.85,
          z + (random() - 0.5) * 0.7,
        );
        leaf.scale.y = 0.85;
        this.scene.add(leaf);
      }
      this.colliders.push({ x, z, radius: 0.55 });
    }
  }

  private buildLights(trimMaterial: THREE.Material): void {
    const hemisphere = new THREE.HemisphereLight(0xb8ccf0, 0x3a2a1e, 1.05);
    this.scene.add(hemisphere);

    const overhead = new THREE.PointLight(0xffd9a8, 42, 32, 1.8);
    overhead.position.set(0, 7.3, 0.5);
    this.scene.add(overhead);

    for (const direction of [-1, 1]) {
      const fill = new THREE.PointLight(0x7aa9e8, 26, 30, 1.9);
      fill.position.set(direction * 9, 6.7, 4.5);
      this.scene.add(fill);
    }

    const fixtureMaterial = new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffdfa6,
      emissiveIntensity: 2.4,
      roughness: 0.4,
    });

    for (const x of [-15.3, -5, 5, 15.3]) {
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), fixtureMaterial);
      fixture.position.set(x, ROOM.height - 0.24, ROOM.backWallZ + 2.6);
      this.scene.add(fixture);
    }

    // Small brass sconce-like details between exhibits keep the back wall alive.
    for (const x of [-5, 5]) {
      const sconce = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, 0.42, 12),
        trimMaterial,
      );
      sconce.position.set(x, 4.8, ROOM.backWallZ + 0.28);
      this.scene.add(sconce);
    }
  }

  private buildStations(initialStatuses: Record<ExhibitId, StationStatus>): void {
    for (const exhibit of caseExhibits) {
      const group = new THREE.Group();
      group.position.x = exhibit.station.x;
      this.scene.add(group);

      const width = exhibit.frameHeight * exhibit.aspect;
      const height = exhibit.frameHeight;
      const centerY = ROOM.artCenterY;
      const frameWidth = width + 0.56;
      const frameHeight = height + 0.56;

      const woodFrameMaterial = new THREE.MeshStandardMaterial({
        color: 0x2f2115,
        roughness: 0.5,
        metalness: 0.25,
      });
      const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xc29a5b,
        roughness: 0.32,
        metalness: 0.82,
      });

      const outerFrame = new THREE.Mesh(
        new THREE.BoxGeometry(frameWidth, frameHeight, 0.22),
        woodFrameMaterial,
      );
      outerFrame.position.set(0, centerY, ROOM.backWallZ + 0.11);
      outerFrame.castShadow = this.qualitySettings.shadows;
      group.add(outerFrame);

      const innerMat = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.24, height + 0.24, 0.14),
        goldMaterial,
      );
      innerMat.position.set(0, centerY, ROOM.backWallZ + 0.29);
      group.add(innerMat);

      const fallbackTexture = createFallbackTexture();
      const artMaterial = new THREE.MeshBasicMaterial({
        map: fallbackTexture,
        toneMapped: false,
      });
      const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), artMaterial);
      artPlane.position.set(0, centerY, ROOM.backWallZ + 0.365);
      artPlane.name = `artwork-${exhibit.id}`;
      group.add(artPlane);

      const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(
        exhibit.image,
        (texture) => {
          if (this.disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = maxAnisotropy;
          artMaterial.map = texture;
          artMaterial.needsUpdate = true;
          fallbackTexture.dispose();
          this.onTextureSettled(fallbackTexture);
        },
        undefined,
        () => {
          this.onTextureSettled(fallbackTexture);
        },
      );

      const hitPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(width + 1.5, height + 1.8),
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
          colorWrite: false,
        }),
      );
      hitPlane.position.set(0, centerY - 0.15, ROOM.backWallZ + 0.6);
      hitPlane.userData.stationId = exhibit.id;
      group.add(hitPlane);
      this.stationHitMeshes.push(hitPlane);

      if (exhibit.id === "nefertiti") {
        const caseMesh = new THREE.Mesh(
          new THREE.BoxGeometry(frameWidth + 0.34, frameHeight + 0.34, 0.62),
          new THREE.MeshPhysicalMaterial({
            color: 0xbfe0ff,
            transparent: true,
            opacity: 0.09,
            roughness: 0.06,
            metalness: 0.1,
            depthWrite: false,
          }),
        );
        caseMesh.position.set(0, centerY, ROOM.backWallZ + 0.52);
        group.add(caseMesh);
      }

      const pictureLight = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(2.6, width * 0.8 + 0.4), 0.07, 0.2),
        new THREE.MeshStandardMaterial({
          color: 0xfff0d1,
          emissive: 0xffd79a,
          emissiveIntensity: 1.8,
          roughness: 0.5,
        }),
      );
      pictureLight.position.set(0, centerY + frameHeight / 2 + 0.28, ROOM.backWallZ + 0.58);
      group.add(pictureLight);

      const plaqueCanvas = document.createElement("canvas");
      plaqueCanvas.width = 512;
      plaqueCanvas.height = 160;
      const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
      plaqueTexture.colorSpace = THREE.SRGBColorSpace;
      drawPlaque(plaqueCanvas, exhibit, initialStatuses[exhibit.id] ?? "locked");
      plaqueTexture.needsUpdate = true;

      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.55, 0.05),
        new THREE.MeshBasicMaterial({ map: plaqueTexture, toneMapped: false }),
      );
      plaque.position.set(0, ROOM.plaqueY, ROOM.backWallZ + 0.06);
      group.add(plaque);

      const stationStatus = initialStatuses[exhibit.id] ?? "locked";
      const initialColor =
        stationStatus === "solved"
          ? COLOR_SOLVED
          : stationStatus === "investigated"
            ? COLOR_INVESTIGATED
            : COLOR_LOCKED;

      const ringMaterial = new THREE.MeshStandardMaterial({
        color: initialColor,
        emissive: initialColor,
        emissiveIntensity: 1.15,
        roughness: 0.35,
        metalness: 0.25,
        transparent: true,
        opacity: 0.92,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 12, 48), ringMaterial);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.04, exhibit.station.interactZ);
      group.add(ring);

      const markerBaseY = centerY + frameHeight / 2 + 0.85;
      const markerMaterial = new THREE.MeshStandardMaterial({
        color: initialColor,
        emissive: initialColor,
        emissiveIntensity: 1.35,
        roughness: 0.25,
        metalness: 0.3,
      });
      const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), markerMaterial);
      marker.position.set(0, markerBaseY, ROOM.backWallZ + 0.9);
      marker.visible = stationStatus !== "solved";
      group.add(marker);

      const spotlight = new THREE.SpotLight(0xffe3b8, 420, 30, 0.44, 0.68, 1.75);
      spotlight.position.set(0, ROOM.height - 0.6, -3.2);
      spotlight.target.position.set(0, centerY - 0.2, ROOM.backWallZ + 0.3);
      if (this.qualitySettings.shadows) {
        spotlight.castShadow = true;
        spotlight.shadow.mapSize.set(
          this.qualitySettings.shadowMapSize,
          this.qualitySettings.shadowMapSize,
        );
        spotlight.shadow.bias = -0.0008;
        spotlight.shadow.camera.near = 1;
        spotlight.shadow.camera.far = 26;
      }
      group.add(spotlight);
      group.add(spotlight.target);

      const station: StationRuntime = {
        exhibit,
        group,
        ringMaterial,
        marker,
        markerBaseY,
        spotlight,
        plaqueCanvas,
        plaqueTexture,
        status: stationStatus,
      };
      this.stations.set(exhibit.id, station);
    }

    // Each texture settles once; initialise progress callback counts.
    this.handlers.onProgress?.(0, caseExhibits.length);
  }

  private onTextureSettled(fallbackTexture: THREE.CanvasTexture): void {
    if (this.disposed) {
      fallbackTexture.dispose();
      return;
    }
    this.texturesLoaded += 1;
    this.handlers.onProgress?.(this.texturesLoaded, caseExhibits.length);
    if (this.texturesLoaded >= caseExhibits.length) {
      this.signalReady();
    }
  }

  private applyStationStatus(station: StationRuntime, status: StationStatus): void {
    station.status = status;
    const color =
      status === "solved"
        ? COLOR_SOLVED
        : status === "investigated"
          ? COLOR_INVESTIGATED
          : COLOR_LOCKED;
    station.ringMaterial.color.setHex(color);
    station.ringMaterial.emissive.setHex(color);
    station.ringMaterial.emissiveIntensity = status === "solved" ? 0.6 : 1.15;
    station.marker.material.color.setHex(color);
    station.marker.material.emissive.setHex(color);
    station.marker.visible = status !== "solved";
    station.spotlight.intensity = status === "solved" ? 470 : 420;
    drawPlaque(station.plaqueCanvas, station.exhibit, status);
    station.plaqueTexture.needsUpdate = true;
  }

  private buildPlayer(): void {
    this.player.position.set(0, 0, 5.2);
    this.player.rotation.y = Math.PI;
    this.scene.add(this.player);

    const blobShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.58, 24),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    blobShadow.rotation.x = -Math.PI / 2;
    blobShadow.position.y = 0.03;
    this.player.add(blobShadow);

    this.player.add(this.avatarRig);

    const coatMaterial = new THREE.MeshStandardMaterial({
      color: 0x223252,
      roughness: 0.78,
    });
    const darkMaterial = new THREE.MeshStandardMaterial({
      color: 0x18202f,
      roughness: 0.7,
    });
    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0xe7c2a0,
      roughness: 0.72,
    });
    const hatMaterial = new THREE.MeshStandardMaterial({
      color: 0xb98f62,
      roughness: 0.72,
    });
    const hatBandMaterial = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.65,
    });
    const scarfMaterial = new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      roughness: 0.55,
    });
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xe3b657,
      roughness: 0.3,
      metalness: 0.8,
    });
    const lensMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xa8d8ff,
      transparent: true,
      opacity: 0.32,
      roughness: 0.05,
      metalness: 0.05,
      depthWrite: false,
    });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.52, 6, 16), coatMaterial);
    torso.position.y = 1.0;
    torso.castShadow = this.qualitySettings.shadows;
    this.avatarRig.add(torso);

    const coatTail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.46, 0.55, 16, 1, true),
      coatMaterial,
    );
    coatTail.position.y = 0.68;
    coatTail.material.side = THREE.DoubleSide;
    this.avatarRig.add(coatTail);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), skinMaterial);
    head.position.y = 1.55;
    head.castShadow = this.qualitySettings.shadows;
    this.avatarRig.add(head);

    for (const eyeX of [-0.08, 0.08]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x1a1410 }),
      );
      eye.position.set(eyeX, 1.57, 0.21);
      this.avatarRig.add(eye);
    }

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.065, 10, 24), scarfMaterial);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.33;
    this.avatarRig.add(scarf);

    const hatBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.45, 0.045, 26),
      hatMaterial,
    );
    hatBrim.position.y = 1.73;
    hatBrim.castShadow = this.qualitySettings.shadows;
    this.avatarRig.add(hatBrim);

    const hatCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.27, 0.26, 24),
      hatMaterial,
    );
    hatCrown.position.y = 1.87;
    hatCrown.castShadow = this.qualitySettings.shadows;
    this.avatarRig.add(hatCrown);

    const hatBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.255, 0.275, 0.07, 24),
      hatBandMaterial,
    );
    hatBand.position.y = 1.79;
    this.avatarRig.add(hatBand);

    const buildLeg = (target: THREE.Group, x: number): void => {
      target.position.set(x, 0.52, 0);
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.105, 0.09, 0.5, 12),
        darkMaterial,
      );
      leg.position.y = -0.25;
      leg.castShadow = this.qualitySettings.shadows;
      target.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.32), darkMaterial);
      shoe.position.set(0, -0.48, 0.07);
      target.add(shoe);
      this.avatarRig.add(target);
    };
    buildLeg(this.leftLeg, -0.15);
    buildLeg(this.rightLeg, 0.15);

    // Magnifying glass in the detective's right hand.
    this.magnifier.position.set(0.45, 1.02, 0.12);
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10),
      goldMaterial,
    );
    handle.position.y = -0.22;
    handle.rotation.z = 0.35;
    this.magnifier.add(handle);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 10, 24), goldMaterial);
    rim.position.set(0.09, 0.03, 0);
    this.magnifier.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), lensMaterial);
    lens.position.set(0.09, 0.03, 0.005);
    this.magnifier.add(lens);
    this.avatarRig.add(this.magnifier);
  }
}
