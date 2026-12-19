import * as THREE from "three";

import type {
  ArtworkDiagnostic,
  ArtworkLoadStatus,
  ArtworkRecord,
} from "../types";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const TEXTURE_SIZE = 1024;

/** Creates an HTMLCanvasElement with the given draw function. */
function createCanvas(size: number, draw: Draw): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D bağlamı oluşturulamadı.");
  }
  draw(ctx, size, size);
  return canvas;
}

/** Creates a THREE.CanvasTexture from a draw function. */
function createTexture(
  size: number,
  draw: Draw,
  colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace,
): THREE.CanvasTexture {
  const canvas = createCanvas(size, draw);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = colorSpace;
  return texture;
}

/** Adds soft, irregular weathering stains. */
function stains(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  color: string,
  maxAlpha: number,
): void {
  for (let i = 0; i < count; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 30 + Math.random() * 120;
    const gradient = ctx.createRadialGradient(x, y, 2, x, y, r);
    gradient.addColorStop(0, color.replace("ALPHA", String(maxAlpha * Math.random())));
    gradient.addColorStop(1, color.replace("ALPHA", "0"));
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

/** Generates noise patterns on the canvas. */
function noise(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  alpha: number,
  light = true,
): void {
  for (let i = 0; i < count; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = Math.random() * 1.6 + 0.3;
    const shade = light ? 255 : 0;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${alpha * Math.random()})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- stone ---

function drawStone(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#b3a488";
  ctx.fillRect(0, 0, w, h);
  const rows = 10;
  const rowH = h / rows;
  for (let row = 0; row < rows; row += 1) {
    let x = row % 2 === 0 ? 0 : -w / 6;
    while (x < w) {
      const blockW = w / 5 + (Math.random() - 0.5) * w / 8;
      const y = row * rowH;
      const shade = 164 + Math.floor(Math.random() * 26);
      ctx.fillStyle = `rgb(${shade},${shade - 12},${shade - 38})`;
      ctx.fillRect(x + 1.5, y + 1.5, blockW - 3, rowH - 3);
      // Bevel highlight at the top edge, shadow at the bottom.
      ctx.fillStyle = "rgba(255,250,235,0.16)";
      ctx.fillRect(x + 1.5, y + 1.5, blockW - 3, 3);
      ctx.fillStyle = "rgba(50,40,25,0.18)";
      ctx.fillRect(x + 1.5, y + rowH - 4, blockW - 3, 3);
      // Chisel marks.
      for (let i = 0; i < 5; i += 1) {
        ctx.strokeStyle = `rgba(90,78,58,${0.05 + Math.random() * 0.08})`;
        ctx.lineWidth = 0.8;
        const cx = x + 6 + Math.random() * (blockW - 12);
        const cy = y + 6 + Math.random() * (rowH - 12);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (Math.random() - 0.5) * 16, cy + (Math.random() - 0.5) * 6);
        ctx.stroke();
      }
      x += blockW;
    }
  }
  ctx.strokeStyle = "rgba(74,62,44,0.4)";
  ctx.lineWidth = 1.6;
  for (let row = 0; row <= rows; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, row * rowH);
    ctx.lineTo(w, row * rowH);
    ctx.stroke();
  }
  stains(ctx, w, h, 26, "rgba(70,60,40,ALPHA)", 0.08);
  noise(ctx, w, h, 6000, 0.1);
  noise(ctx, w, h, 3000, 0.08, false);
}

// --- stone bump ---

function drawStoneBump(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#9a9a9a";
  ctx.fillRect(0, 0, w, h);
  const rows = 10;
  const rowH = h / rows;
  for (let row = 0; row < rows; row += 1) {
    let x = row % 2 === 0 ? 0 : -w / 6;
    while (x < w) {
      const blockW = w / 5 + (Math.random() - 0.5) * w / 8;
      const y = row * rowH;
      const shade = 160 + Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x + 2, y + 2, blockW - 4, rowH - 4);
      x += blockW;
    }
  }
  ctx.strokeStyle = "#2a2a2a";
  ctx.lineWidth = 3;
  for (let row = 0; row <= rows; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, row * rowH);
    ctx.lineTo(w, row * rowH);
    ctx.stroke();
  }
  noise(ctx, w, h, 4000, 0.15, false);
}

// --- pavement ---

function drawPavement(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#9c917d";
  ctx.fillRect(0, 0, w, h);
  const cells = 5;
  const cell = w / cells;
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const shade = 136 + Math.floor(Math.random() * 26);
      ctx.fillStyle = `rgb(${shade},${shade - 6},${shade - 24})`;
      ctx.fillRect(x * cell + 3, y * cell + 3, cell - 6, cell - 6);
      ctx.strokeStyle = "rgba(60,52,38,0.25)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i += 1) {
        const sx = x * cell + Math.random() * cell;
        const sy = y * cell + Math.random() * cell;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (Math.random() - 0.5) * 60, sy + (Math.random() - 0.5) * 60);
        ctx.stroke();
      }
    }
  }
  stains(ctx, w, h, 30, "rgba(45,40,30,ALPHA)", 0.14);
  noise(ctx, w, h, 6000, 0.1);
}

// --- pavement bump ---

function drawPavementBump(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#b0b0b0";
  ctx.fillRect(0, 0, w, h);
  const cells = 5;
  const cell = w / cells;
  ctx.strokeStyle = "#202020";
  ctx.lineWidth = 6;
  for (let i = 0; i <= cells; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, h);
    ctx.moveTo(0, i * cell);
    ctx.lineTo(w, i * cell);
  }
  noise(ctx, w, h, 5000, 0.2, false);
}

// --- marble ---

function drawMarble(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#ece7dc";
  for (let layer = 0; layer < 3; layer += 1) {
    for (let i = 0; i < 16; i += 1) {
      ctx.strokeStyle = `rgba(${130 + layer * 14},${126 + layer * 12},${118 + layer * 10},${0.05 + Math.random() * 0.12})`;
      ctx.lineWidth = 0.4 + Math.random() * (1.4 - layer * 0.3);
      ctx.beginPath();
      let x = Math.random() * w;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < h) {
        x += (Math.random() - 0.5) * 40;
        y += 16 + Math.random() * 26;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  // Warm flecks.
  stains(ctx, w, h, 8, "rgba(190,170,140,ALPHA)", 0.05);
  noise(ctx, w, h, 2500, 0.045);
}

// --- red marble ---

function drawRedMarble(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#77302c";
  for (let i = 0; i < 24; i += 1) {
    ctx.strokeStyle = `rgba(230,200,190,${0.04 + Math.random() * 0.1})`;
    ctx.lineWidth = 0.5 + Math.random();
    ctx.beginPath();
    let x = Math.random() * w;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < h) {
      x += (Math.random() - 0.5) * 50;
      y += 12 + Math.random() * 22;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  stains(ctx, w, h, 10, "rgba(30,10,8,ALPHA)", 0.12);
  noise(ctx, w, h, 1500, 0.05);
}

// --- wood ---

function drawWood(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#6a4a30";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i += 1) {
    ctx.strokeStyle = `rgba(40,24,12,${0.06 + Math.random() * 0.18})`;
    ctx.lineWidth = 0.5 + Math.random() * 2.2;
    ctx.beginPath();
    const y = Math.random() * h;
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 20) {
      ctx.lineTo(x, y + Math.sin(x * 0.015 + i) * 4);
    }
    ctx.stroke();
  }
  // Knots.
  for (let i = 0; i < 5; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    for (let r = 16; r > 2; r -= 3) {
      ctx.strokeStyle = `rgba(35,20,8,${0.2 + Math.random() * 0.15})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  noise(ctx, w, h, 2600, 0.07);
}

// --- wood bump ---

function drawWoodBump(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 50; i += 1) {
    ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},0.08)`;
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    const y = Math.random() * h;
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 24) {
      ctx.lineTo(x, y + Math.sin(x * 0.015 + i) * 4);
    }
    ctx.stroke();
  }
}

// --- parquet ---

function drawParquet(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#8a633f";
  ctx.fillRect(0, 0, w, h);
  const plankH = h / 8;
  for (let row = 0; row < 8; row += 1) {
    const offset = row % 2 === 0 ? 0 : w / 4;
    for (let col = -1; col < 3; col += 1) {
      const x = col * (w / 2) + offset;
      const shade = 112 + Math.floor(Math.random() * 30);
      ctx.fillStyle = `rgb(${shade},${Math.floor(shade * 0.72)},${Math.floor(shade * 0.45)})`;
      ctx.fillRect(x + 1.5, row * plankH + 1.5, w / 2 - 3, plankH - 3);
      // Grain in each plank.
      for (let g = 0; g < 6; g += 1) {
        ctx.strokeStyle = `rgba(50,30,12,${0.05 + Math.random() * 0.08})`;
        ctx.lineWidth = 0.7;
        const gy = row * plankH + 4 + Math.random() * (plankH - 8);
        ctx.beginPath();
        ctx.moveTo(x + 4, gy);
        ctx.bezierCurveTo(x + w / 8, gy + 3, x + w / 4, gy - 3, x + w / 2 - 4, gy + 1);
        ctx.stroke();
      }
    }
  }
  noise(ctx, w, h, 3000, 0.06);
}

// --- parquet bump ---

function drawParquetBump(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#a0a0a0";
  ctx.fillRect(0, 0, w, h);
  const plankH = h / 8;
  ctx.strokeStyle = "#181818";
  ctx.lineWidth = 5;
  for (let row = 0; row <= 8; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, row * plankH);
    ctx.lineTo(w, row * plankH);
  }
  for (let row = 0; row < 8; row += 1) {
    const offset = row % 2 === 0 ? 0 : w / 4;
    for (let col = -1; col < 3; col += 1) {
      ctx.beginPath();
      ctx.moveTo(col * (w / 2) + offset, row * plankH);
      ctx.lineTo(col * (w / 2) + offset, row * plankH + plankH);
    }
  }
}

// --- roof tiles ---

function drawTile(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#6f3426";
  ctx.fillRect(0, 0, w, h);
  const rows = 12;
  const rowH = h / rows;
  const tileW = w / 14;
  for (let row = 0; row < rows; row += 1) {
    const offset = row % 2 === 0 ? 0 : tileW / 2;
    for (let col = -1; col < 15; col += 1) {
      const x = col * tileW + offset;
      const y = row * rowH;
      const shade = 116 + Math.floor(Math.random() * 32);
      const gradient = ctx.createLinearGradient(x, y, x, y + rowH);
      gradient.addColorStop(0, `rgb(${shade + 26},${Math.floor(shade * 0.52)},${Math.floor(shade * 0.36)})`);
      gradient.addColorStop(1, `rgb(${shade - 20},${Math.floor(shade * 0.4)},${Math.floor(shade * 0.28)})`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + tileW / 2, y + rowH, tileW / 2, Math.PI, 0);
      ctx.lineTo(x + tileW, y + rowH);
      ctx.lineTo(x, y + rowH);
      ctx.fill();
      ctx.strokeStyle = "rgba(35,12,8,0.5)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Moss and weathering.
      if (Math.random() > 0.75) {
        ctx.fillStyle = `rgba(80,96,52,${0.08 + Math.random() * 0.12})`;
        ctx.beginPath();
        ctx.arc(x + tileW / 2 + (Math.random() - 0.5) * tileW * 0.5, y + rowH * 0.8, tileW * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// --- tile bump ---

function drawTileBump(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#606060";
  ctx.fillRect(0, 0, w, h);
  const rows = 12;
  const rowH = h / rows;
  const tileW = w / 14;
  for (let row = 0; row < rows; row += 1) {
    const offset = row % 2 === 0 ? 0 : tileW / 2;
    for (let col = -1; col < 15; col += 1) {
      const x = col * tileW + offset;
      const y = row * rowH;
      ctx.fillStyle = "#c8c8c8";
      ctx.beginPath();
      ctx.arc(x + tileW / 2, y + rowH, tileW / 2 - 2, Math.PI, 0);
      ctx.lineTo(x + tileW - 2, y + rowH);
      ctx.lineTo(x + 2, y + rowH);
      ctx.fill();
    }
  }
} // closes drawTileBump function

/** Plaster pattern for procedural generation. */
function drawPlaster(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#efead6";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#a5853f";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, w, h);
  for (let i = 0; i < 20; i += 1) {
    ctx.fillStyle = "#d5c79f";
    const x = (Math.random() * w) | 0;
    const y = (Math.random() * h) | 0;
    ctx.fillRect(x, y, 4, 4);
  }
}

/** Grass pattern for procedural generation (no bump). */
function drawGrass(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = "#8c5c36";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#6b4424";
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, w, h);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const words = text.split(/\s+/).filter(Boolean);
  let line = "";
  let linesDrawn = 0;
  let cursorY = y;
  for (let i = 0; i < words.length; i += 1) {
    const candidate = line.length > 0 ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && line.length > 0) {
      linesDrawn += 1;
      if (linesDrawn >= maxLines) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, cursorY);
        return cursorY;
      }
      ctx.fillText(line, x, cursorY);
      cursorY += lineHeight;
      line = words[i];
    } else {
      line = candidate;
    }
  }
  if (line.length > 0 && linesDrawn < maxLines) {
    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

function drawArtworkPlaceholder(
  canvas: HTMLCanvasElement,
  artwork: ArtworkRecord,
  status: ArtworkLoadStatus,
  error: string | null,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#1d1915";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#a8874a";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = "rgba(232, 213, 168, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  ctx.textAlign = "center";
  ctx.fillStyle = "#c9b27e";
  ctx.font = "600 22px Georgia, serif";
  ctx.fillText("GAZİ ÜNİVERSİTESİ KOLEKSİYONU", w / 2, 84);

  ctx.strokeStyle = "rgba(168, 135, 74, 0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 70, 104);
  ctx.lineTo(w / 2 + 70, 104);
  ctx.stroke();

  ctx.fillStyle = "#f0e4c8";
  ctx.font = `bold ${w > 600 ? 44 : 34}px Georgia, serif`;
  let y = wrapCanvasText(ctx, artwork.title, w / 2, Math.round(h * 0.3), w - 140, 54, 3);
  y += 8;
  ctx.fillStyle = "#d2bf98";
  ctx.font = "italic 30px Georgia, serif";
  ctx.fillText(artwork.artist, w / 2, y);
  y += 40;
  ctx.fillStyle = "#a9997b";
  ctx.font = "24px Georgia, serif";
  ctx.fillText(
    `${artwork.year ?? "yıl belirtilmemiş"} · ${artwork.technique}`,
    w / 2,
    y,
  );

  const boxTop = Math.round(h * 0.58);
  const boxHeight = Math.min(220, h - boxTop - 70);
  ctx.fillStyle = status === "failed" ? "rgba(112, 46, 38, 0.55)" : "rgba(58, 50, 40, 0.75)";
  ctx.fillRect(64, boxTop, w - 128, boxHeight);
  ctx.strokeStyle = status === "failed" ? "#c98274" : "#a8874a";
  ctx.lineWidth = 2;
  ctx.strokeRect(64, boxTop, w - 128, boxHeight);

  ctx.fillStyle = status === "failed" ? "#ffd9cf" : "#eadbb9";
  ctx.font = "600 26px Georgia, serif";
  ctx.fillText(
    status === "failed" ? "ESER GÖRSELİ YÜKLENEMEDİ" : "ESER GÖRSELİ YÜKLENİYOR…",
    w / 2,
    boxTop + 50,
  );
  ctx.font = "22px Georgia, serif";
  ctx.fillStyle = "#dfd1b4";
  if (status === "failed") {
    wrapCanvasText(
      ctx,
      "Görsel dosyasına ulaşılamadı. Eser panelini açıp “Tekrar Dene” ile yeniden yükleyebilirsiniz.",
      w / 2,
      boxTop + 92,
      w - 190,
      32,
      3,
    );
    if (error) {
      ctx.fillStyle = "#c9a79f";
      ctx.font = "18px Georgia, serif";
      ctx.fillText(error.length > 72 ? `${error.slice(0, 71)}…` : error, w / 2, boxTop + boxHeight - 18);
    }
  } else {
    wrapCanvasText(
      ctx,
      "Gerçek koleksiyon görseli yükleniyor. Bu kart, görsel hazır olana kadar eserin künyesini gösterir.",
      w / 2,
      boxTop + 94,
      w - 190,
      32,
      3,
    );
  }

  ctx.fillStyle = "#a99a80";
  ctx.font = "20px Georgia, serif";
  ctx.fillText("Temsilî sergi alanı · Gazi Üniversitesi Resim ve Heykel Müzesi", w / 2, h - 56);
}

interface ArtworkEntry {
  artwork: ArtworkRecord;
  key: string;
  texture: THREE.Texture;
  placeholderCanvas: HTMLCanvasElement;
  status: ArtworkLoadStatus;
  error: string | null;
  actualAspect: number | null;
  aspectOk: boolean;
  mesh: THREE.Mesh | null;
  materialName: string;
  image: HTMLImageElement | null;
  attempt: number;
}

const ASPECT_TOLERANCE = 0.12;

/** MaterialsLibrary - provides procedural PBR materials and the central texture cache. */
export class MaterialsLibrary {
  private cache = new Map<string, THREE.MeshStandardMaterial>();
  private textures = new Map<string, THREE.Texture>();
  private textureStatus = new Map<string, ArtworkLoadStatus>();
  private artworkEntries = new Map<string, ArtworkEntry>();
  private anisotropy: number;

  constructor(anisotropy: number = 4) {
    this.anisotropy = anisotropy;
  }

  /** Gets or creates a cached CanvasTexture with repeating wrap (tileable surfaces). */
  texture(key: string, draw: Draw, srgb: boolean | THREE.ColorSpace = THREE.SRGBColorSpace): THREE.CanvasTexture {
    const cached = this.textures.get(key);
    if (cached) {
      return cached as THREE.CanvasTexture;
    }
    const texture = createTexture(TEXTURE_SIZE, draw, srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace);
    texture.anisotropy = this.anisotropy;
    this.textures.set(key, texture);
    this.textureStatus.set(key, "loaded");
    return texture;
  }

  /**
   * Gets or creates a cached CanvasTexture of arbitrary size with clamped
   * wrapping. Used for plaques, maps, document cards and station graphics.
   */
  canvasTexture(
    key: string,
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
    srgb = true,
  ): THREE.CanvasTexture {
    const cached = this.textures.get(key);
    if (cached) {
      return cached as THREE.CanvasTexture;
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      draw(ctx, width, height);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = this.anisotropy;
    texture.needsUpdate = true;
    this.textures.set(key, texture);
    this.textureStatus.set(key, "loaded");
    return texture;
  }

  /** Gets or creates a cached MeshStandardMaterial. */
  private standard(key: string, options: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
    const cached = this.cache.get(key);
    if (cached) {
      return cached;
    }
    const material = new THREE.MeshStandardMaterial(options);
    material.name = key;
    // Cached materials are owned and disposed by MaterialsLibrary.
    material.userData.shared = true;
    this.cache.set(key, material);
    return material;
  }

  /** Stone material with roughness .92, metalness 0. */
  stone(): THREE.MeshStandardMaterial {
    const map = this.texture("stone", drawStone);
    map.repeat.set(3, 2);
    const bumpMap = this.texture("stone-bump", drawStoneBump, false);
    bumpMap.repeat.set(3, 2);
    return this.standard("stone", { map, bumpMap, bumpScale: 0.05, roughness: 0.92, metalness: 0 });
  }

  /** Stone light material with roughness .88, metalness 0. */
  stoneLight(): THREE.MeshStandardMaterial {
    const map = this.texture("stone-light", drawStone);
    map.repeat.set(2, 2);
    const bumpMap = this.texture("stone-bump", drawStoneBump, false);
    bumpMap.repeat.set(2, 2);
    return this.standard("stone-light", { map, bumpMap, bumpScale: 0.04, color: "#e9e1cf", roughness: 0.88 });
  }

  /** Pavement material with roughness .95. */
  pavement(): THREE.MeshStandardMaterial {
    const map = this.texture("pavement", drawPavement);
    map.repeat.set(10, 5);
    const bumpMap = this.texture("pavement-bump", drawPavementBump, false);
    bumpMap.repeat.set(10, 5);
    return this.standard("pavement", { map, bumpMap, bumpScale: 0.06, roughness: 0.95 });
  }

  /** Marble material with roughness .34, metalness .02. */
  marble(): THREE.MeshStandardMaterial {
    const map = this.texture("marble", drawMarble);
    map.repeat.set(1, 2);
    return this.standard("marble", { map, roughness: 0.34, metalness: 0.02 });
  }

  /** Red marble material with roughness .42. */
  redMarble(): THREE.MeshStandardMaterial {
    const map = this.texture("red-marble", drawRedMarble);
    return this.standard("red-marble", { map, roughness: 0.42 });
  }

  /** Wood material with roughness .72. */
  wood(): THREE.MeshStandardMaterial {
    const map = this.texture("wood", drawWood);
    const bumpMap = this.texture("wood-bump", drawWoodBump, false);
    return this.standard("wood", { map, bumpMap, bumpScale: 0.02, roughness: 0.72 });
  }

  /** Parquet material with roughness .58. */
  parquet(): THREE.MeshStandardMaterial {
    const map = this.texture("parquet", drawParquet);
    map.repeat.set(3, 3);
    const bumpMap = this.texture("parquet-bump", drawParquetBump, false);
    bumpMap.repeat.set(3, 3);
    return this.standard("parquet", { map, bumpMap, bumpScale: 0.03, roughness: 0.58 });
  }

  /** Tile material with roughness .85. */
  tile(): THREE.MeshStandardMaterial {
    const map = this.texture("tile", drawTile);
    map.repeat.set(6, 4);
    const bumpMap = this.texture("tile-bump", drawTileBump, false);
    bumpMap.repeat.set(6, 4);
    return this.standard("tile", { map, bumpMap, bumpScale: 0.08, roughness: 0.85 });
  }

  /** Plaster material (warm off-white, never pure white) with roughness .95. */
  plaster(): THREE.MeshStandardMaterial {
    const map = this.texture("plaster", drawPlaster);
    map.repeat.set(3, 2);
    return this.standard("plaster", { map, color: "#e4dcc8", roughness: 0.95, metalness: 0 });
  }

  /** Grass material with roughness 1 (no bump). */
  grass(): THREE.MeshStandardMaterial {
    const map = this.texture("grass", drawGrass);
    return this.standard("grass", { map, roughness: 1 });
  }

  /** Brass material. */
  brass(): THREE.MeshStandardMaterial {
    return this.standard("brass", { color: "#b08d3f", roughness: 0.32, metalness: 0.85 });
  }

  /** Bronze material. */
  bronze(): THREE.MeshStandardMaterial {
    return this.standard("bronze", { color: "#6b5530", roughness: 0.5, metalness: 0.7 });
  }

  /** Frame gold material. */
  frameGold(): THREE.MeshStandardMaterial {
    return this.standard("frame-gold", { color: "#8f7134", roughness: 0.45, metalness: 0.55 });
  }

  /** Frame dark material. */
  frameDark(): THREE.MeshStandardMaterial {
    return this.standard("frame-dark", { color: "#2d2419", roughness: 0.6 });
  }

  /** Glass material: low roughness, slight opacity, front-side transparency. */
  glass(): THREE.MeshStandardMaterial {
    return this.standard("glass", {
      color: "#cfe3e6",
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.18,
    });
  }

  /** Iron material. */
  iron(): THREE.MeshStandardMaterial {
    return this.standard("iron", { color: "#2b2a28", roughness: 0.55, metalness: 0.6 });
  }

  /** Foliage material. */
  foliage(): THREE.MeshStandardMaterial {
    return this.standard("foliage", { color: "#4c5c38", roughness: 0.9 });
  }

  /** Trunk material. */
  trunk(): THREE.MeshStandardMaterial {
    return this.standard("trunk", { color: "#4a3826", roughness: 0.95 });
  }

  /**
   * Warm emissive material for visible lamp fixtures and picture-light bars.
   * Kept deliberately moderate (emissiveIntensity 1.15) so fixtures read as
   * warm lamps rather than blown-out white blobs; actual illumination comes
   * from the lights in LightingRig.
   */
  lampGlow(): THREE.MeshStandardMaterial {
    return this.standard("lamp-glow", {
      color: "#f0c98f",
      emissive: "#ffc47a",
      emissiveIntensity: 1.15,
      roughness: 0.5,
    });
  }

  /** Marker material: completed or open state. */
  marker(complete: boolean): THREE.MeshStandardMaterial {
    return this.standard(complete ? "marker-done" : "marker-open", {
      color: complete ? "#9ad3a4" : "#e8c56a",
      emissive: complete ? "#4f9a5e" : "#c79a3d",
      emissiveIntensity: 1.1,
      roughness: 0.4,
    });
  }

  /**
   * Central artwork texture loader. Keyed by `artwork:<id>` in the texture
   * cache. While pending or when loading fails, the returned texture shows an
   * explanatory placeholder card with the artwork's title and artist. The real
   * image is drawn from the declared `/collection/...` file, converted to sRGB,
   * given anisotropy and validated against the declared aspect ratio.
   */
  artworkTexture(artwork: ArtworkRecord): THREE.Texture {
    const key = `artwork:${artwork.id}`;
    const existing = this.artworkEntries.get(artwork.id);
    if (existing) {
      return existing.texture;
    }

    const width = 768;
    const height = Math.min(1280, Math.max(480, Math.round(width / artwork.aspect)));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    drawArtworkPlaceholder(canvas, artwork, "pending", null);

    const texture = new THREE.Texture(canvas);
    texture.name = key;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = this.anisotropy;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;

    const entry: ArtworkEntry = {
      artwork,
      key,
      texture,
      placeholderCanvas: canvas,
      status: "pending",
      error: null,
      actualAspect: null,
      aspectOk: false,
      mesh: null,
      materialName: `artwork:${artwork.id}:canvas`,
      image: null,
      attempt: 0,
    };

    this.artworkEntries.set(artwork.id, entry);
    this.textures.set(key, texture);
    this.textureStatus.set(key, "pending");
    this.loadArtworkImage(entry);
    return texture;
  }

  private redrawPlaceholder(entry: ArtworkEntry): void {
    drawArtworkPlaceholder(entry.placeholderCanvas, entry.artwork, entry.status, entry.error);
    // If the real image never loaded, the texture still points at the
    // placeholder canvas; flag it for re-upload.
    if (entry.texture.image === entry.placeholderCanvas) {
      entry.texture.needsUpdate = true;
    }
  }

  private loadArtworkImage(entry: ArtworkEntry): void {
    entry.attempt += 1;
    const attempt = entry.attempt;
    const { artwork } = entry;
    const image = new Image();
    image.decoding = "async";
    image.crossOrigin = "anonymous";

    const fail = (message: string) => {
      if (this.artworkEntries.get(artwork.id) !== entry || entry.attempt !== attempt) return;
      entry.status = "failed";
      entry.error = message;
      entry.aspectOk = false;
      this.textureStatus.set(entry.key, "failed");
      this.redrawPlaceholder(entry);
      console.error(
        `[artwork:${artwork.id}] ${artwork.image} yüklenemedi — ${message} (materyal: ${entry.materialName})`,
      );
    };

    image.onload = () => {
      if (this.artworkEntries.get(artwork.id) !== entry || entry.attempt !== attempt) return;
      try {
        const naturalWidth = image.naturalWidth;
        const naturalHeight = image.naturalHeight;
        if (naturalWidth <= 0 || naturalHeight <= 0) {
          fail("Görsel çözümlenemedi: boyut bilgisi okunamadı (decode hatası).");
          return;
        }
        const actualAspect = naturalWidth / naturalHeight;
        const relativeError = Math.abs(actualAspect - artwork.aspect) / artwork.aspect;
        const aspectOk = relativeError <= ASPECT_TOLERANCE;
        entry.image = image;
        entry.actualAspect = actualAspect;
        entry.aspectOk = aspectOk;
        entry.error = null;
        entry.status = "loaded";
        entry.texture.image = image;
        entry.texture.needsUpdate = true;
        this.textureStatus.set(entry.key, "loaded");
        if (!aspectOk) {
          const warning =
            `[artwork:${artwork.id}] ${artwork.image} oran uyuşmazlığı: gerçek ${actualAspect.toFixed(3)}, beklenen ${artwork.aspect.toFixed(3)} (${naturalWidth}×${naturalHeight}).`;
          entry.error = `Oran uyuşmazlığı: gerçek ${actualAspect.toFixed(3)} / beklenen ${artwork.aspect.toFixed(3)}`;
          console.warn(warning);
        }
      } catch (error) {
        fail(`Görsel işlenemedi: ${error instanceof Error ? error.message : "bilinmeyen hata"}`);
      }
    };

    image.onerror = () => {
      fail("Görsel indirilemedi veya çözümlenemedi (HTTP/decoding hatası).");
    };

    image.src = artwork.image;
  }

  /** Retries loading the real image for a failed artwork; keeps the same texture object. */
  retryArtwork(artworkId: string): boolean {
    const entry = this.artworkEntries.get(artworkId);
    if (!entry) {
      return false;
    }
    entry.status = "pending";
    entry.error = null;
    entry.actualAspect = null;
    entry.aspectOk = false;
    entry.image = null;
    entry.texture.image = entry.placeholderCanvas;
    this.textureStatus.set(entry.key, "pending");
    this.redrawPlaceholder(entry);
    entry.texture.needsUpdate = true;
    this.loadArtworkImage(entry);
    return true;
  }

  /** Associates the rendered canvas mesh so diagnostics can report visibility and material name. */
  registerArtworkMesh(artworkId: string, mesh: THREE.Mesh, materialName?: string): void {
    const entry = this.artworkEntries.get(artworkId);
    if (!entry) return;
    entry.mesh = mesh;
    if (materialName) {
      entry.materialName = materialName;
    }
  }

  getArtworkStatus(artworkId: string): ArtworkLoadStatus | null {
    return this.artworkEntries.get(artworkId)?.status ?? null;
  }

  getArtworkError(artworkId: string): string | null {
    return this.artworkEntries.get(artworkId)?.error ?? null;
  }

  isArtworkAspectOk(artworkId: string): boolean | null {
    const entry = this.artworkEntries.get(artworkId);
    return entry ? entry.aspectOk : null;
  }

  getArtworkActualAspect(artworkId: string): number | null {
    return this.artworkEntries.get(artworkId)?.actualAspect ?? null;
  }

  /** Per-artwork diagnostics consumed by the dev-only ?debugAssets=1 panel. */
  getArtworkDiagnostics(): ArtworkDiagnostic[] {
    const result: ArtworkDiagnostic[] = [];
    for (const entry of this.artworkEntries.values()) {
      result.push({
        id: entry.artwork.id,
        path: entry.artwork.image,
        status: entry.status,
        error: entry.error,
        materialName: entry.materialName,
        meshVisible: entry.mesh ? entry.mesh.visible : false,
        aspectOk: entry.aspectOk,
        actualAspect: entry.actualAspect,
        expectedAspect: entry.artwork.aspect,
      });
    }
    return result;
  }

  /** Returns a mapping of all texture statuses for the dev ?debugAssets=1 panel. */
  getTextureStatuses(): Record<string, ArtworkLoadStatus> {
    const result: Record<string, ArtworkLoadStatus> = {};
    for (const key of this.textures.keys()) {
      const status = this.textureStatus.get(key);
      if (status) {
        result[key] = status;
      }
    }
    return result;
  }

  /** Disposes all cached textures and materials, clearing internal maps. */
  dispose(): void {
    for (const material of this.cache.values()) {
      material.dispose();
    }
    this.cache.clear();

    for (const [key, texture] of this.textures) {
      texture.dispose();
      texture.image = null;
      this.textureStatus.delete(key);
    }
    this.textures.clear();
    this.textureStatus.clear();
    this.artworkEntries.clear();
  }
}
