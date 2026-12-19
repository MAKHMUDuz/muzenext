import * as THREE from "three";

import {
  artworkHotspotId,
  collection,
  getArtworkPlacement,
} from "../data/collection";
import { FLOOR_Y } from "../data/world";
import { freezeStatic } from "./GeometryHelpers";
import type { MaterialsLibrary } from "./MaterialsLibrary";

/**
 * Creates a CanvasTexture from a draw function with SRGB color space and
 * configured anisotropy. The returned texture is intended to be registered
 * with the MaterialsLibrary for proper disposal tracking.
 */
function textTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  materialsLibrary: MaterialsLibrary,
): THREE.CanvasTexture {
  // Unique keys are essential: panels with different copy must never share
  // a cached texture. canvasTexture() returns sRGB, anisotropic, clamped
  // textures and registers them for centralized disposal.
  return materialsLibrary.canvasTexture(key, width, height, (ctx) => draw(ctx), true);
}

/**
 * Representative exhibition interior: a lobby with documentary stations and a
 * gallery hung with real Gazi collection works. The interior is explicitly a
 * designed exhibition space, not a claim about the building's current rooms.
 */
export class InteriorBuilder {
  readonly group = new THREE.Group();
  private readonly interactiveFrames: THREE.Object3D[] = [];
  private readonly materialsLibrary: MaterialsLibrary;

  constructor(materials: MaterialsLibrary) {
    this.materialsLibrary = materials;
  }

  build(): THREE.Group {
    this.buildShell();
    this.buildOpening();
    this.buildArtworks();
    this.buildFurniture();
    this.buildCeilingFixtures();
    this.group.name = "interior";
    freezeStatic(this.group);
    return this.group;
  }

  /** Frame groups tagged with their hotspot id for raycast interaction. */
  getInteractiveFrames(): THREE.Object3D[] {
    return this.interactiveFrames;
  }

  private box(
    width: number,
    height: number,
    depth: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    return mesh;
  }

  // --- shell -------------------------------------------------------------

  private buildShell(): void {
    const parquet = this.materialsLibrary.parquet();
    const plaster = this.materialsLibrary.plaster();
    const wood = this.materialsLibrary.wood();

    // Floors.
    const lobbyFloor = new THREE.Mesh(new THREE.PlaneGeometry(15, 9.2), parquet);
    lobbyFloor.rotation.x = -Math.PI / 2;
    lobbyFloor.position.set(0, FLOOR_Y, 4.6);
    lobbyFloor.receiveShadow = true;
    lobbyFloor.userData.walkable = true;
    this.group.add(lobbyFloor);

    const galleryFloor = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), parquet);
    galleryFloor.rotation.x = -Math.PI / 2;
    galleryFloor.position.set(0, FLOOR_Y, -6);
    galleryFloor.receiveShadow = true;
    galleryFloor.userData.walkable = true;
    this.group.add(galleryFloor);

    // Lobby side walls.
    this.box(0.3, 5.4, 9.6, plaster, -7.65, FLOOR_Y + 2.7, 4.7);
    this.box(0.3, 5.4, 9.6, plaster, 7.65, FLOOR_Y + 2.7, 4.7);

    // Lobby back wall with a 6 m wide opening.
    for (const sign of [-1, 1]) {
      this.box(4.5, 5.4, 0.3, plaster, sign * 5.25, FLOOR_Y + 2.7, -0.15);
    }
    this.box(6, 1.9, 0.3, plaster, 0, FLOOR_Y + 4.45, -0.15); // lintel above opening

    // Gallery walls.
    this.box(0.3, 5.8, 12.3, plaster, -13.15, FLOOR_Y + 2.9, -6);
    this.box(0.3, 5.8, 12.3, plaster, 13.15, FLOOR_Y + 2.9, -6);
    this.box(26.3, 5.8, 0.3, plaster, 0, FLOOR_Y + 2.9, -12.15);
    for (const sign of [-1, 1]) {
      this.box(10, 5.8, 0.3, plaster, sign * 8, FLOOR_Y + 2.9, 0.15);
    }

    // Ceilings.
    const lobbyCeiling = new THREE.Mesh(new THREE.PlaneGeometry(15, 9.2), plaster);
    lobbyCeiling.rotation.x = Math.PI / 2;
    lobbyCeiling.position.set(0, FLOOR_Y + 5.4, 4.6);
    this.group.add(lobbyCeiling);

    const galleryCeiling = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), plaster);
    galleryCeiling.rotation.x = Math.PI / 2;
    galleryCeiling.position.set(0, FLOOR_Y + 5.8, -6);
    this.group.add(galleryCeiling);

    // Ceiling beams in the gallery.
    for (let i = 0; i < 7; i += 1) {
      this.box(26, 0.3, 0.4, wood, 0, FLOOR_Y + 5.6, -1.2 - i * 1.7);
    }

    // Wainscoting along every wall.
    this.box(0.12, 1.15, 9.4, wood, -7.48, FLOOR_Y + 0.575, 4.7);
    this.box(0.12, 1.15, 9.4, wood, 7.48, FLOOR_Y + 0.575, 4.7);
    this.box(0.12, 1.15, 12.2, wood, -12.98, FLOOR_Y + 0.575, -6);
    this.box(0.12, 1.15, 12.2, wood, 12.98, FLOOR_Y + 0.575, -6);
    this.box(26.2, 1.15, 0.12, wood, 0, FLOOR_Y + 0.575, -11.98);
    for (const sign of [-1, 1]) {
      this.box(10, 1.15, 0.12, wood, sign * 8, FLOOR_Y + 0.575, 0.02);
    }

    // Skirting boards.
    const skirting = this.materialsLibrary.frameDark();
    this.box(15, 0.18, 0.08, skirting, 0, FLOOR_Y + 0.09, 0.05);
    this.box(26, 0.18, 0.08, skirting, 0, FLOOR_Y + 0.09, -11.95);

    // Door jamb on the inside of the façade wall.
    this.box(0.24, 4.3, 0.6, this.materialsLibrary.marble(), -1.8, FLOOR_Y + 2.15, 9.0);
    this.box(0.24, 4.3, 0.6, this.materialsLibrary.marble(), 1.8, FLOOR_Y + 2.15, 9.0);
  }

  private buildOpening(): void {
    const marble = this.materialsLibrary.marble();

    // Open pointed-arch portal between lobby and gallery. The arch is built
    // from a real void plus stone voussoirs: the previous implementation
    // placed a solid ShapeGeometry across the opening, which visually walled
    // off the gallery. Here the opening (6 m wide, 4.0 m at the apex) stays
    // completely clear for walking and sight lines.
    const halfSpan = 3.0;
    const springY = 2.15;
    const rise = 1.85;
    const centerX = (rise * rise - halfSpan * halfSpan) / (2 * halfSpan);
    const radius = halfSpan + centerX;
    const apexAngle = Math.atan2(rise, -centerX);
    const frameZ = 0.06;

    // Door jambs flanking the opening.
    for (const sign of [-1, 1]) {
      this.box(0.5, springY, 0.55, marble, sign * (halfSpan + 0.22), FLOOR_Y + springY / 2, frameZ);
    }

    // Voussoirs along the two arcs.
    const stones = 9;
    for (const side of [-1, 1]) {
      const cx = side * centerX;
      for (let i = 0; i < stones; i += 1) {
        const t0 = i / stones;
        const t1 = (i + 1) / stones;
        const tm = (t0 + t1) / 2;
        let theta: number;
        if (side === -1) {
          // Left arc: from pi (left spring) down to apexAngle.
          theta = Math.PI + (apexAngle - Math.PI) * tm;
        } else {
          // Right arc: from 0 (right spring) up to pi - apexAngle.
          theta = (Math.PI - apexAngle) * tm;
        }
        const baseX = side === -1 ? centerX : -centerX;
        const tangentAngle = side === -1 ? theta - Math.PI / 2 : theta + Math.PI / 2;
        // Shift each stone outward from the opening centre line.
        const outward = 0.18;
        const px = baseX + (radius + outward) * Math.cos(theta);
        const py = FLOOR_Y + springY + (radius + outward) * Math.sin(theta);
        const stone = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.6), marble);
        stone.position.set(px, py, frameZ);
        stone.rotation.z = tangentAngle;
        stone.castShadow = true;
        this.group.add(stone);
      }
    }

    // Keystone at the apex.
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.68), marble);
    keystone.position.set(0, FLOOR_Y + springY + rise + 0.12, frameZ);
    keystone.castShadow = true;
    this.group.add(keystone);

    // Wooden pilasters flanking the portal on the lobby side.
    for (const sign of [-1, 1]) {
      this.box(0.32, 4.5, 0.46, this.materialsLibrary.wood(), sign * 3.52, FLOOR_Y + 2.25, 0.12);
    }
  }

  // --- artworks -----------------------------------------------------------

  private buildArtworks(): void {
    const gold = this.materialsLibrary.frameGold();
    const dark = this.materialsLibrary.frameDark();
    const brass = this.materialsLibrary.brass();

    for (const artwork of collection) {
      const placement = getArtworkPlacement(artwork);
      const group = new THREE.Group();
      group.position.set(placement.x, FLOOR_Y + 2.95, placement.z);
      group.rotation.y = placement.rotationY;
      group.userData.hotspotId = artworkHotspotId(artwork.id);

      const maxHeight = 1.85;
      const maxWidth = 2.5;
      let height = maxHeight;
      let width = height * artwork.aspect;
      if (width > maxWidth) {
        width = maxWidth;
        height = width / artwork.aspect;
      }

      const frameDepth = 0.14;
      const frameMaterial = artwork.core ? gold : dark;
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.28, height + 0.28, frameDepth),
        frameMaterial,
      );
      group.add(frame);

      // Inner mat (plain color, no texture needed for inner background)
      const innerMat = new THREE.MeshStandardMaterial({
        color: "#f2ead8",
        roughness: 0.9,
      });
      const mat = new THREE.Mesh(
        new THREE.PlaneGeometry(width + 0.16, height + 0.16),
        innerMat,
      );
      mat.position.z = frameDepth / 2 + 0.001;
      group.add(mat);

      // Artwork texture using the centralized MaterialsLibrary loader
      // with pending/loaded/failed state, onLoad/onError, and aspect validation.
      const texture = this.materialsLibrary.artworkTexture(artwork);
      const canvasMaterial = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.62,
        metalness: 0,
      });
      canvasMaterial.name = `artwork:${artwork.id}:canvas`;
      canvasMaterial.color.set("#ffffff");
      const canvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        canvasMaterial,
      );
      canvasMesh.position.z = frameDepth / 2 + 0.004;
      canvasMesh.name = `artwork-canvas:${artwork.id}`;
      group.add(canvasMesh);
      this.materialsLibrary.registerArtworkMesh(artwork.id, canvasMesh, canvasMaterial.name);

      // Picture light bar.
      const lightBar = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(width, 1.2), 0.06, 0.08),
        brass,
      );
      lightBar.position.set(0, height / 2 + 0.34, frameDepth / 2 + 0.1);
      group.add(lightBar);
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(width, 1.1), 0.035),
        this.materialsLibrary.lampGlow(),
      );
      glow.position.set(0, height / 2 + 0.3, frameDepth / 2 + 0.14);
      group.add(glow);

      // Brass label plaque under the frame.
      // Use the MaterialsLibrary textTexture which creates a CanvasTexture
      // with proper SRGB and anisotropy, and registers it for disposal.
      const plaqueTexture = textTexture(`plaque-${artwork.id}`, 512, 160, (ctx) => {
        ctx.fillStyle = "#221a10";
        ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = "#a5853f";
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, 496, 144);
        ctx.fillStyle = "#ecd9a6";
        ctx.font = "bold 30px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(artwork.artist, 256, 58);
        ctx.font = "26px Georgia, serif";
        const title = artwork.title.length > 34 ? `${artwork.title.slice(0, 33)}…` : artwork.title;
        ctx.fillText(title, 256, 98);
        ctx.font = "22px Georgia, serif";
        ctx.fillStyle = "#bda67a";
        ctx.fillText(artwork.year ?? "yıl belirtilmemiş", 256, 132);
      }, this.materialsLibrary);
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.19),
        new THREE.MeshStandardMaterial({ map: plaqueTexture, roughness: 0.55, metalness: 0.25 }),
      );
      plaque.position.set(0, -height / 2 - 0.36, frameDepth / 2 + 0.005);
      group.add(plaque);

      this.group.add(group);
      this.interactiveFrames.push(group);
    }
  }

  // --- furniture ----------------------------------------------------------

  private buildFurniture(): void {
    const wood = this.materialsLibrary.wood();
    const dark = this.materialsLibrary.frameDark();
    const brass = this.materialsLibrary.brass();
    const glass = this.materialsLibrary.glass();

    // Archive desk (finale) in the lobby centre.
    this.box(1.9, 0.12, 1.0, wood, 0, FLOOR_Y + 0.92, 2.95);
    for (const [dx, dz] of [
      [-0.82, -0.4],
      [0.82, -0.4],
      [-0.82, 0.4],
      [0.82, 0.4],
    ]) {
      this.box(0.1, 0.9, 0.1, dark, dx, FLOOR_Y + 0.45, 2.95 + dz);
    }
    const ledger = this.box(0.8, 0.05, 0.55, this.materialsLibrary.plaster(), -0.3, FLOOR_Y + 1.0, 2.9);
    void ledger;
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 12), brass);
    lampBase.position.set(0.55, FLOOR_Y + 1.18, 2.9);
    this.group.add(lampBase);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.2, 14, 1, true),
      this.materialsLibrary.lampGlow(),
    );
    lampShade.position.set(0.55, FLOOR_Y + 1.45, 2.9);
    this.group.add(lampShade);

    // Easel with a canvas.
    const easelGroup = new THREE.Group();
    easelGroup.position.set(-6.0, FLOOR_Y, 5.6);
    const legMaterial = dark;
    for (const [x, z, tilt] of [
      [-0.45, 0, 0.18],
      [0.45, 0, -0.18],
      [0, 0.35, 0],
    ]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.9, 0.07), legMaterial);
      leg.position.set(x, 0.95, z);
      leg.rotation.z = tilt;
      easelGroup.add(leg);
    }
    const canvasBoard = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.04), this.materialsLibrary.plaster());
    canvasBoard.position.set(0, 1.15, -0.02);
    canvasBoard.rotation.x = -0.12;
    easelGroup.add(canvasBoard);
    const sketch = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 1.0),
      new THREE.MeshStandardMaterial({ color: "#d8cbb0", roughness: 0.9 }),
    );
    sketch.position.set(0, 1.16, 0.01);
    sketch.rotation.x = -0.12;
    easelGroup.add(sketch);
    this.group.add(easelGroup);

    // 1934 display case.
    this.box(1.3, 0.9, 1.1, dark, -6.6, FLOOR_Y + 0.45, 1.9);
    this.box(1.24, 0.75, 1.04, glass, -6.6, FLOOR_Y + 1.25, 1.9);
    this.box(1.3, 0.06, 1.1, dark, -6.6, FLOOR_Y + 1.63, 1.9);
    for (let i = -1; i <= 1; i += 1) {
      const doc = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), this.materialsLibrary.plaster());
      doc.position.set(-6.6 + i * 0.36, FLOOR_Y + 1.3, 1.9 + 0.53);
      this.group.add(doc);
    }

    // 1937 map table.
    this.box(1.45, 0.1, 1.1, wood, 6.0, FLOOR_Y + 0.9, 1.6);
    for (const [dx, dz] of [
      [-0.62, -0.44],
      [0.62, -0.44],
      [-0.62, 0.44],
      [0.62, 0.44],
    ]) {
      this.box(0.09, 0.88, 0.09, dark, 6.0 + dx, FLOOR_Y + 0.44, 1.6 + dz);
    }
    // Map texture using MaterialsLibrary textTexture
    const mapTexture = textTexture("map-gallery-guide", 512, 384, (ctx) => {
      ctx.fillStyle = "#e9dfc6";
      ctx.fillRect(0, 0, 512, 384);
      ctx.strokeStyle = "#8d6f3e";
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, 480, 352);
      ctx.fillStyle = "#4c3a22";
      ctx.font = "bold 28px Georgia, serif";
      ctx.fillText("TEMSİLÎ SERGİ ALANI", 40, 78);
      ctx.font = "22px Georgia, serif";
      ctx.fillStyle = "#77603c";
      ctx.fillText("Giriş holü · Galeri", 40, 122);
      ctx.beginPath();
      ctx.moveTo(120, 180);
      ctx.lineTo(392, 180);
      ctx.lineTo(392, 300);
      ctx.lineTo(120, 300);
      ctx.closePath();
      ctx.stroke();
      ctx.font = "20px Georgia, serif";
      ctx.fillText("Koleksiyon sergisi", 150, 250);
      ctx.fillStyle = "#8d3d24";
      ctx.fillText("1930–1932 duruşları", 160, 340);
    }, this.materialsLibrary);
    const mapPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.28, 0.96),
      new THREE.MeshStandardMaterial({ map: mapTexture, roughness: 0.85 }),
    );
    mapPlane.rotation.x = -Math.PI / 2;
    mapPlane.position.set(6.0, FLOOR_Y + 0.96, 1.6);
    this.group.add(mapPlane);

    // Episode 1 exhibition wall panel. The text is limited to sourced facts
    // from the official institutional pages; no invented quotations or
    // dialogue are placed in the scene.
    const briefTexture = textTexture("wall-episode-1-brief", 1024, 640, (ctx) => {
      ctx.fillStyle = "#1e2736";
      ctx.fillRect(0, 0, 1024, 640);
      ctx.strokeStyle = "#a8874a";
      ctx.lineWidth = 10;
      ctx.strokeRect(26, 26, 972, 588);
      ctx.textAlign = "center";
      ctx.fillStyle = "#d9c79a";
      ctx.font = "bold 48px Georgia, serif";
      ctx.fillText("BİR KURUMUN DOĞUŞU", 512, 112);
      ctx.font = "34px Georgia, serif";
      ctx.fillStyle = "#efe3c6";
      const lines = [
        "1926 — Konya'da Orta Muallim Mektebi",
        "1927–1928 — Ankara'ya geçiş ve Pedagoji Bölümü",
        "8 Ağustos 1927 — Tarihî binanın temeli",
        "1930 — Yeni hizmet binası",
        "1932 — Resim-İş Eğitimi Anabilim Dalı",
      ];
      lines.forEach((line, index) => ctx.fillText(line, 512, 190 + index * 66));
      ctx.font = "24px Georgia, serif";
      ctx.fillStyle = "#b9a67c";
      ctx.fillText(
        "Kaynak: Gazi Üniversitesi resmî kurumsal sayfaları · Temsilî sergi alanı",
        512,
        572,
      );
    }, this.materialsLibrary);
    const briefPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.44),
      new THREE.MeshStandardMaterial({ map: briefTexture, roughness: 0.8 }),
    );
    briefPanel.rotation.y = -Math.PI / 2;
    briefPanel.position.set(7.44, FLOOR_Y + 2.4, 5.8);
    this.group.add(briefPanel);

    // Benches.
    for (const [x, z] of [
      [-4.7, -5.475],
      [4.7, -5.475],
    ]) {
      this.box(1.8, 0.1, 0.55, wood, x, FLOOR_Y + 0.46, z);
      for (const dx of [-0.7, 0.7]) {
        this.box(0.12, 0.46, 0.4, dark, x + dx, FLOOR_Y + 0.23, z);
      }
    }
  }

  private buildCeilingFixtures(): void {
    const brass = this.materialsLibrary.brass();
    const glow = this.materialsLibrary.lampGlow();

    const fixtures: [number, number, number][] = [
      // Lobby
      [-4.5, 4.2, FLOOR_Y + 5.2],
      [4.5, 4.2, FLOOR_Y + 5.2],
      [0, 6.8, FLOOR_Y + 5.2],
      // Gallery
      [-6, -3, FLOOR_Y + 5.6],
      [0, -3, FLOOR_Y + 5.6],
      [6, -3, FLOOR_Y + 5.6],
      [-6, -8.5, FLOOR_Y + 5.6],
      [0, -8.5, FLOOR_Y + 5.6],
      [6, -8.5, FLOOR_Y + 5.6],
    ];
    for (const [x, z, y] of fixtures) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), brass);
      stem.position.set(x, y + 0.2, z);
      this.group.add(stem);
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glow);
      bowl.position.set(x, y, z);
      this.group.add(bowl);
    }
  }
}