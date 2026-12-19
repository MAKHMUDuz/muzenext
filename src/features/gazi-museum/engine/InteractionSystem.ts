import * as THREE from "three";

import type { EngineHotspotDef, EpisodeStop } from "../types";
import { FLOOR_Y, groundHeightAt } from "../data/world";
import type { MaterialsLibrary } from "./MaterialsLibrary";

interface StopMarker {
  ring: THREE.Mesh;
  beacon: THREE.Mesh;
  baseY: number;
  phase: number;
}

const GOLD = new THREE.Color("#f2c66d");
const GOLD_DIM = new THREE.Color("#a8874a");
const PAPER = "#ece2ca";
const INK = "#223042";
const WARM_DARK = "#1a2330";

/** Draw a wrapped heading helper shared by the station panels. */
function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/);
  let line = "";
  let cursorY = y;
  for (const word of words) {
    const probe = line ? `${line} ${word}` : word;
    if (ctx.measureText(probe).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      cursorY += lineHeight;
      line = word;
    } else {
      line = probe;
    }
  }
  if (line) {
    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

function drawPlaqueFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  background = WARM_DARK,
): void {
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#c7a35c";
  ctx.lineWidth = Math.max(5, width * 0.012);
  ctx.strokeRect(10, 10, width - 20, height - 20);
}

/**
 * Builds the physical evidence stations for the four Episode 1 stops, the
 * interaction markers and the in-world guidance arrow / waypoint trail. The
 * artwork frames are supplied by the InteriorBuilder. The system answers
 * proximity and raycast queries and exposes no React state.
 */
export class InteractionSystem {
  private readonly root = new THREE.Group();
  private readonly guidanceRoot = new THREE.Group();
  private readonly markers = new Map<string, StopMarker>();
  private readonly interactables: THREE.Object3D[] = [];
  private readonly localMaterials: THREE.Material[] = [];
  private readonly arrowMaterials: THREE.MeshBasicMaterial[] = [];
  private readonly trailMaterials: THREE.MeshBasicMaterial[] = [];
  private readonly arrows: THREE.Mesh[] = [];
  private readonly trailDots: THREE.Mesh[] = [];
  private readonly waypointRing: THREE.Mesh;
  private readonly waypointMaterial: THREE.MeshBasicMaterial;
  private completed = new Set<string>();
  private guidanceStop: EpisodeStop | null = null;
  private readonly materials: MaterialsLibrary;
  private readonly hotspots: EngineHotspotDef[];

  constructor(
    scene: THREE.Scene,
    hotspots: EngineHotspotDef[],
    materials: MaterialsLibrary,
    artworkFrames: THREE.Object3D[],
  ) {
    this.materials = materials;
    this.hotspots = hotspots;
    this.root.name = "interaction-stations";

    for (const hotspot of hotspots) {
      if (hotspot.kind === "stop") {
        this.buildStopStation(hotspot);
        this.buildMarker(hotspot);
      }
    }
    // Artwork frame groups are tagged by the InteriorBuilder; make sure the
    // hotspot id is also present on every child before raycasting.
    for (const frame of artworkFrames) {
      const id = frame.userData.hotspotId;
      if (typeof id === "string") {
        frame.traverse((child) => {
          child.userData.hotspotId = id;
        });
      }
    }
    this.interactables.push(...artworkFrames);

    // --- Guidance visuals ------------------------------------------------
    this.guidanceRoot.name = "guidance";
    const arrowGeometry = new THREE.ConeGeometry(0.17, 0.52, 4);
    arrowGeometry.rotateX(Math.PI / 2);
    arrowGeometry.rotateY(Math.PI / 4);
    for (let i = 0; i < 5; i += 1) {
      const material = new THREE.MeshBasicMaterial({
        color: GOLD,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        toneMapped: false,
      });
      this.arrowMaterials.push(material);
      const arrow = new THREE.Mesh(arrowGeometry, material);
      arrow.visible = false;
      arrow.renderOrder = 4;
      this.arrows.push(arrow);
      this.guidanceRoot.add(arrow);
    }

    const dotGeometry = new THREE.CircleGeometry(0.13, 16);
    dotGeometry.rotateX(-Math.PI / 2);
    for (let i = 0; i < 10; i += 1) {
      const material = new THREE.MeshBasicMaterial({
        color: GOLD,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        toneMapped: false,
      });
      this.trailMaterials.push(material);
      const dot = new THREE.Mesh(dotGeometry, material);
      dot.visible = false;
      dot.renderOrder = 3;
      this.trailDots.push(dot);
      this.guidanceRoot.add(dot);
    }

    const ringGeometry = new THREE.RingGeometry(0.55, 0.72, 36);
    ringGeometry.rotateX(-Math.PI / 2);
    this.waypointMaterial = new THREE.MeshBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.waypointRing = new THREE.Mesh(ringGeometry, this.waypointMaterial);
    this.waypointRing.visible = false;
    this.waypointRing.renderOrder = 2;
    this.guidanceRoot.add(this.waypointRing);

    this.root.add(this.guidanceRoot);
    scene.add(this.root);
  }

  private groundFor(hotspot: EngineHotspotDef): number {
    return hotspot.zone === "exterior" ? groundHeightAt(hotspot.x, hotspot.z) : FLOOR_Y;
  }

  private tagInteractable(object: THREE.Object3D, hotspotId: string): void {
    object.traverse((child) => {
      child.userData.hotspotId = hotspotId;
    });
    this.interactables.push(object);
  }

  private localStandard(
    options: THREE.MeshStandardMaterialParameters,
    name: string,
  ): THREE.MeshStandardMaterial {
    const material = new THREE.MeshStandardMaterial(options);
    material.name = name;
    material.userData.shared = true;
    this.localMaterials.push(material);
    return material;
  }

  private addPanel(
    group: THREE.Group,
    key: string,
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    position: [number, number, number],
    rotationX = 0,
    rotationY = 0,
  ): THREE.Mesh {
    const texture = this.materials.canvasTexture(key, 768, Math.round(768 * (height / width)), draw);
    const material = this.localStandard(
      { map: texture, roughness: 0.68, metalness: 0.04 },
      `station-panel:${key}`,
    );
    const panelMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    panelMesh.position.set(...position);
    panelMesh.rotation.set(rotationX, rotationY, 0);
    group.add(panelMesh);
    return panelMesh;
  }

  private buildStopStation(hotspot: EngineHotspotDef): void {
    const y = this.groundFor(hotspot);
    const group = new THREE.Group();
    group.position.set(hotspot.x, y, hotspot.z);
    // Stations all open toward their approach point (+Z local by default).
    group.rotation.y = Math.atan2(
      hotspot.approach.x - hotspot.x,
      hotspot.approach.z - hotspot.z,
    );
    group.name = `stop-station:${hotspot.id}`;

    const wood = this.materials.wood();
    const dark = this.materials.frameDark();
    const brass = this.materials.brass();
    const stone = this.materials.stone();
    const stoneLight = this.materials.stoneLight();
    const glass = this.materials.glass();

    if (hotspot.id === "hs-stop-1926") {
      // Reading table with an archival document case.
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 0.78), wood);
      top.position.set(0, 0.84, 0);
      top.castShadow = true;
      top.receiveShadow = true;
      group.add(top);
      for (const [dx, dz] of [
        [-1.02, -0.28],
        [1.02, -0.28],
        [-1.02, 0.28],
        [1.02, 0.28],
      ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), dark);
        leg.position.set(dx, 0.4, dz);
        leg.castShadow = true;
        group.add(leg);
      }
      // Raised glass vitrine.
      const vitrine = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 0.62), glass);
      vitrine.position.set(0, 1.13, 0);
      group.add(vitrine);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.04, 0.68), brass);
      rim.position.set(0, 1.39, 0);
      group.add(rim);
      // Angled document card inside the case, facing the visitor.
      this.addPanel(
        group,
        "stop-1926-document",
        1.15,
        0.52,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, PAPER);
          ctx.fillStyle = INK;
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.17)}px Georgia, serif`;
          ctx.fillText("1926", w / 2, h * 0.34);
          ctx.font = `bold ${Math.round(w * 0.072)}px Georgia, serif`;
          ctx.fillText("ORTA MUALLİM MEKTEBİ", w / 2, h * 0.56);
          ctx.font = `${Math.round(w * 0.056)}px Georgia, serif`;
          ctx.fillStyle = "#4d5560";
          ctx.fillText("Konya · Türkçe Bölümü ile ilk öğretim yılı", w / 2, h * 0.78);
        },
        [0, 1.12, 0.315],
        -0.14,
      );
      // Front brass label plate.
      this.addPanel(
        group,
        "stop-1926-plaque",
        0.64,
        0.18,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, WARM_DARK);
          ctx.fillStyle = "#e7d5a8";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.11)}px Georgia, serif`;
          ctx.fillText("KANIT 1/4 · 1926 KURULUŞ", w / 2, h * 0.64);
        },
        [0, 0.64, 0.432],
        -0.06,
      );
    } else if (hotspot.id === "hs-stop-1927-ankara") {
      // Foundation stele at the second narrative stop.
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.28, 0.72), stoneLight);
      base.position.y = 0.14;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.52, 0.36), stone);
      body.position.y = 1.04;
      body.castShadow = true;
      group.add(body);
      this.addPanel(
        group,
        "stop-1927-ankara-foundation",
        0.9,
        1.08,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, PAPER);
          ctx.fillStyle = "#8d3d24";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.1)}px Georgia, serif`;
          ctx.fillText("8 AĞUSTOS 1927", w / 2, h * 0.2);
          ctx.fillStyle = INK;
          ctx.font = `bold ${Math.round(w * 0.075)}px Georgia, serif`;
          ctx.fillText("SAAT 17.00", w / 2, h * 0.34);
          ctx.strokeStyle = "#9c6b2c";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(w * 0.24, h * 0.8);
          ctx.lineTo(w * 0.24, h * 0.61);
          ctx.quadraticCurveTo(w / 2, h * 0.24, w * 0.76, h * 0.61);
          ctx.lineTo(w * 0.76, h * 0.8);
          ctx.stroke();
          ctx.fillStyle = "#4d5560";
          ctx.font = `${Math.round(w * 0.058)}px Georgia, serif`;
          ctx.fillText("TARİHÎ BİNANIN TEMELİ", w / 2, h * 0.93);
        },
        [0, 1.14, 0.186],
      );
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.52), stoneLight);
      cap.position.y = 1.86;
      cap.castShadow = true;
      group.add(cap);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), brass);
      finial.position.y = 2.02;
      group.add(finial);
    } else if (hotspot.id === "hs-stop-1927-foundation") {
      // 1930 service-building milestone; the relief echoes the facade.
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.3, 0.86), stoneLight);
      base.position.y = 0.15;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);
      const stele = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.78, 0.34), stone);
      stele.position.y = 1.19;
      stele.castShadow = true;
      group.add(stele);
      this.addPanel(
        group,
        "stop-1927-foundation-panel",
        0.78,
        1.18,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, WARM_DARK);
          ctx.fillStyle = "#e7d5a8";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.11)}px Georgia, serif`;
          ctx.fillText("1930", w / 2, h * 0.15);
          ctx.font = `${Math.round(w * 0.075)}px Georgia, serif`;
          ctx.fillText("YENİ HİZMET BİNASI", w / 2, h * 0.24);
          // Pointed arch outline.
          ctx.strokeStyle = "#d2ae65";
          ctx.lineWidth = 10;
          const cx = w / 2;
          const baseY = h * 0.9;
          const span = w * 0.5;
          const springY = h * 0.6;
          ctx.beginPath();
          ctx.moveTo(cx - span, baseY);
          ctx.lineTo(cx - span, springY);
          ctx.quadraticCurveTo(cx - span * 0.75, h * 0.32, cx, h * 0.28);
          ctx.quadraticCurveTo(cx + span * 0.75, h * 0.32, cx + span, springY);
          ctx.lineTo(cx + span, baseY);
          ctx.stroke();
          // Symmetry axis.
          ctx.setLineDash([10, 10]);
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#b9a67c";
          ctx.beginPath();
          ctx.moveTo(cx, h * 0.26);
          ctx.lineTo(cx, h * 0.92);
          ctx.stroke();
          ctx.setLineDash([]);
          // Stone joint lines.
          ctx.strokeStyle = "rgba(210,174,101,0.5)";
          ctx.lineWidth = 3;
          for (let i = 1; i <= 3; i += 1) {
            const y = springY + ((baseY - springY) * i) / 4;
            ctx.beginPath();
            ctx.moveTo(cx - span, y);
            ctx.lineTo(cx + span, y);
            ctx.stroke();
          }
          ctx.fillStyle = "#c9b78e";
          ctx.font = `${Math.round(w * 0.052)}px Georgia, serif`;
          ctx.fillText("EĞİTİM YENİ YERİNDE", w / 2, h * 0.955);
        },
        [0, 1.24, 0.176],
      );
      const model = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.36, 4), brass);
      model.position.y = 2.24;
      model.rotation.y = Math.PI / 4;
      model.castShadow = true;
      group.add(model);
    } else {
      // 1930–1932 exhibit table inside the representative interior.
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 0.72), wood);
      top.position.y = 0.82;
      top.castShadow = true;
      top.receiveShadow = true;
      group.add(top);
      for (const [dx, dz] of [
        [-0.98, -0.26],
        [0.98, -0.26],
        [-0.98, 0.26],
        [0.98, 0.26],
      ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.11), dark);
        leg.position.set(dx, 0.39, dz);
        leg.castShadow = true;
        group.add(leg);
      }
      const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.42, 0.6), glass);
      caseMesh.position.y = 1.07;
      group.add(caseMesh);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.04, 0.66), brass);
      bar.position.y = 1.29;
      group.add(bar);
      this.addPanel(
        group,
        "stop-1932-panel",
        0.78,
        0.36,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, PAPER);
          ctx.fillStyle = INK;
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.17)}px Georgia, serif`;
          ctx.fillText("1932", w / 2, h * 0.42);
          ctx.font = `bold ${Math.round(w * 0.075)}px Georgia, serif`;
          ctx.fillText("SANAT EĞİTİMİ", w / 2, h * 0.74);
        },
        [-0.5, 1.06, 0.305],
        -0.24,
      );
      this.addPanel(
        group,
        "stop-1932-art-panel",
        0.78,
        0.36,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, PAPER);
          ctx.fillStyle = INK;
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.17)}px Georgia, serif`;
          ctx.fillText("RESİM-İŞ", w / 2, h * 0.42);
          ctx.font = `bold ${Math.round(w * 0.075)}px Georgia, serif`;
          ctx.fillText("ÖĞRETMEN YETİŞTİRME", w / 2, h * 0.74);
        },
        [0.5, 1.06, 0.305],
        -0.24,
      );
      // Small brass frame accent at the table front.
      this.addPanel(
        group,
        "stop-1930-1932-plaque",
        0.72,
        0.16,
        (ctx, w, h) => {
          drawPlaqueFrame(ctx, w, h, WARM_DARK);
          ctx.fillStyle = "#e7d5a8";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(w * 0.09)}px Georgia, serif`;
          ctx.fillText("KANIT 4/4 · SANAT EĞİTİMİ", w / 2, h * 0.63);
        },
        [0, 0.6, 0.365],
      );
    }

    this.root.add(group);
    this.tagInteractable(group, hotspot.id);
  }

  private buildMarker(hotspot: EngineHotspotDef): void {
    const y = this.groundFor(hotspot);
    const complete = this.completed.has(hotspot.id);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.08, 1.2, 48),
      this.materials.marker(complete),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(hotspot.x, y + 0.025, hotspot.z);
    this.root.add(ring);

    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.13, 0),
      this.materials.marker(complete),
    );
    beacon.position.set(hotspot.x, y + 2.55, hotspot.z);
    beacon.visible = !complete;
    this.root.add(beacon);

    this.markers.set(hotspot.id, {
      ring,
      beacon,
      baseY: y + 2.55,
      phase: Math.random() * Math.PI * 2,
    });
  }

  setCompleted(ids: Iterable<string>): void {
    this.completed = new Set(ids);
    for (const [id, marker] of this.markers) {
      const complete = this.completed.has(id);
      const material = this.materials.marker(complete);
      marker.ring.material = material;
      marker.beacon.material = material;
      marker.beacon.visible = !complete;
    }
  }

  /** Sets the current guided stop; pass null when all four are archived. */
  setGuidance(stop: EpisodeStop | null): void {
    this.guidanceStop = stop;
    if (!stop) {
      this.hideGuidance();
    }
  }

  isCompleted(id: string): boolean {
    return this.completed.has(id);
  }

  /** Nearest hotspot within its radius, preferring what the visitor faces. */
  findNearest(x: number, z: number, yaw: number): EngineHotspotDef | null {
    let best: EngineHotspotDef | null = null;
    let bestScore = Infinity;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    for (const hotspot of this.hotspots) {
      const dx = hotspot.x - x;
      const dz = hotspot.z - z;
      const distance = Math.hypot(dx, dz);
      if (distance > hotspot.radius) {
        continue;
      }
      const facing = distance > 0.001 ? (dx * forwardX + dz * forwardZ) / distance : 1;
      if (facing < -0.3) {
        continue;
      }
      const score = distance - Math.max(0, facing) * 0.9;
      if (score < bestScore) {
        best = hotspot;
        bestScore = score;
      }
    }
    return best;
  }

  raycast(raycaster: THREE.Raycaster): string | null {
    const hits = raycaster.intersectObjects(this.interactables, true);
    for (const hit of hits) {
      let object: THREE.Object3D | null = hit.object;
      while (object) {
        const id = object.userData.hotspotId;
        if (typeof id === "string") {
          return id;
        }
        object = object.parent;
      }
    }
    return null;
  }

  private hideGuidance(): void {
    for (const arrow of this.arrows) arrow.visible = false;
    for (const dot of this.trailDots) dot.visible = false;
    this.waypointRing.visible = false;
  }

  private stopHotspot(stop: EpisodeStop): EngineHotspotDef | null {
    return this.hotspots.find((hotspot) => hotspot.id === stop.hotspotId) ?? null;
  }

  private resolveTarget(
    stop: EpisodeStop,
    hotspot: EngineHotspotDef,
    pose: { x: number; z: number },
  ): { x: number; z: number; stage: "waypoint" | "stop" } {
    for (const waypoint of stop.guidanceWaypoints) {
      if (Math.hypot(waypoint.x - pose.x, waypoint.z - pose.z) > 1.35) {
        return { ...waypoint, stage: "waypoint" };
      }
    }
    return { x: hotspot.x, z: hotspot.z, stage: "stop" };
  }

  private updateGuidance(
    elapsed: number,
    reducedMotion: boolean,
    pose: { x: number; z: number },
  ): void {
    const stop = this.guidanceStop;
    const hotspot = stop ? this.stopHotspot(stop) : null;
    if (!stop || !hotspot || this.completed.has(stop.hotspotId)) {
      this.hideGuidance();
      return;
    }
    const target = this.resolveTarget(stop, hotspot, pose);
    const dx = target.x - pose.x;
    const dz = target.z - pose.z;
    const distance = Math.hypot(dx, dz);
    const stopDistance = Math.hypot(hotspot.x - pose.x, hotspot.z - pose.z);
    const fadeStart = Math.max(1.6, hotspot.radius * 0.92);
    const fadeEnd = Math.max(1.05, hotspot.radius * 0.56);
    const fade =
      target.stage === "stop"
        ? Math.max(0, Math.min(1, (stopDistance - fadeEnd) / Math.max(0.01, fadeStart - fadeEnd)))
        : 1;

    if (distance < 0.4 || fade <= 0.01) {
      this.hideGuidance();
      return;
    }

    const dirX = dx / distance;
    const dirZ = dz / distance;
    const angle = Math.atan2(dirX, dirZ);
    const anim = reducedMotion ? 0 : Math.sin(elapsed * 2.2);
    const groundAtPlayer = groundHeightAt(pose.x, pose.z);
    const targetGround = groundHeightAt(target.x, target.z);

    // Keep one world-space cue. Multiple chevrons plus floor dots competed
    // with the archive HUD and made the route look like several objectives.
    for (let i = 0; i < this.arrows.length; i += 1) {
      const arrow = this.arrows[i];
      const material = this.arrowMaterials[i];
      if (i > 0) {
        arrow.visible = false;
        continue;
      }
      const ahead = Math.min(distance - 0.25, 1.15);
      if (ahead <= 0.2) {
        arrow.visible = false;
        continue;
      }
      const along = ahead / distance;
      const localGround = groundAtPlayer + (targetGround - groundAtPlayer) * along;
      arrow.visible = true;
      arrow.position.set(
        pose.x + dirX * ahead,
        localGround + 1.05 + Math.sin(elapsed * 2.4 - i * 0.7) * (reducedMotion ? 0 : 0.05),
        pose.z + dirZ * ahead,
      );
      arrow.rotation.y = angle;
      const arrowFade = fade * Math.max(0.35, 1 - i * 0.14);
      material.opacity = arrowFade * (reducedMotion ? 0.85 : 0.8 + anim * 0.08);
      arrow.scale.setScalar(0.9 + (reducedMotion ? 0 : 0.06 * Math.sin(elapsed * 2.4 - i * 0.7)));
    }

    // One destination ring remains as the approach cue; hide the old dotted trail.
    for (const dot of this.trailDots) dot.visible = false;

    // Destination floor ring on the active waypoint / stop.
    this.waypointRing.visible = true;
    this.waypointRing.position.set(target.x, targetGround + 0.035, target.z);
    const ringPulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.1) * 0.06;
    this.waypointRing.scale.setScalar(ringPulse);
    this.waypointMaterial.opacity = fade * (reducedMotion ? 0.55 : 0.45 + 0.18 * Math.sin(elapsed * 2.1));
    this.waypointMaterial.color.copy(target.stage === "waypoint" ? GOLD_DIM : GOLD);
  }

  update(
    elapsed: number,
    reducedMotion: boolean,
    pose: { x: number; z: number },
  ): void {
    for (const marker of this.markers.values()) {
      if (marker.beacon.visible) {
        marker.beacon.position.y =
          marker.baseY + Math.sin(elapsed * 1.8 + marker.phase) * (reducedMotion ? 0 : 0.06);
        if (!reducedMotion) {
          marker.beacon.rotation.y = elapsed * 0.8 + marker.phase;
        }
      }
    }
    this.updateGuidance(elapsed, reducedMotion, pose);
  }

  dispose(): void {
    this.root.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
      }
    });
    for (const material of this.localMaterials) material.dispose();
    for (const material of this.arrowMaterials) material.dispose();
    for (const material of this.trailMaterials) material.dispose();
    this.waypointMaterial.dispose();
    this.root.removeFromParent();
    this.root.clear();
    this.guidanceRoot.clear();
    this.markers.clear();
    this.interactables.length = 0;
    this.localMaterials.length = 0;
    this.arrowMaterials.length = 0;
    this.trailMaterials.length = 0;
    this.arrows.length = 0;
    this.trailDots.length = 0;
  }
}
