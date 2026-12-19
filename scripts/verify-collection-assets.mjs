#!/usr/bin/env node
/**
 * verify-collection-assets.mjs
 *
 * Verifies every artwork declared in src/features/gazi-museum/data/collection.ts
 * against public/collection/. Checks:
 *   - exact filename/case exists in public/collection/
 *   - no duplicate manifest image paths
 *   - valid image extension
 *   - non-trivial file size and valid JPEG/PNG/WEBP signature
 *   - manifest `aspect` matches the real pixel dimensions (JPEG/PNG headers)
 *   - aspect within a plausible range (0.3–4)
 *   - extra reference image (historic building photograph) exists
 *
 * Exits with code 1 on any failure, 0 on success.
 * Usage: npm run verify-assets
 */

import * as fs from "node:fs";
import * as path from "node:path";

const root = process.cwd();
const publicDir = path.join(root, "public");
const collectionDir = path.join(publicDir, "collection");
const collectionPath = path.join(root, "src/features/gazi-museum/data/collection.ts");
const REFERENCE_IMAGES = ["/collection/tarihi-bina-fotografi.jpg"];

let failures = 0;
const failureDetails = [];

function fail(message) {
  failures += 1;
  failureDetails.push(message);
  console.error(`  ✗ ${message}`);
}

function ok(message) {
  console.log(`  ✓ ${message}`);
}

/** Minimal image dimension reader for JPEG and PNG. */
function readImageSize(buffer, ext) {
  if (ext === ".png") {
    if (buffer.length >= 24 && buffer.toString("ascii", 1, 4) === "PNG") {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    return null;
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      if (marker === 0xd9 || marker === 0xda) break;
      const length = buffer.readUInt16BE(offset + 2);
      const isSof =
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc;
      if (isSof) {
        const height = buffer.readUInt16BE(offset + 5);
        const width = buffer.readUInt16BE(offset + 7);
        if (width > 0 && height > 0) return { width, height };
      }
      offset += 2 + length;
    }
  }
  return null;
}

// ---- Parse manifest entries -------------------------------------------------
const source = fs.readFileSync(collectionPath, "utf-8");
const entryPattern = /\{[^{}]*?id:\s*"([^"]+)"[^{}]*?image:\s*"([^"]+)"[^{}]*?aspect:\s*([0-9.]+)/gs;
const entries = [];
let match;
while ((match = entryPattern.exec(source)) !== null) {
  entries.push({ id: match[1], image: match[2], aspect: Number.parseFloat(match[3]) });
}

// Also catch image paths that the entry regex above could not associate.
const allImagePaths = Array.from(source.matchAll(/image:\s*"([^"]+)"/g), (m) => m[1]);
const declaredPaths = new Set(entries.map((entry) => entry.image));

console.log(`Manifest entries parsed: ${entries.length}`);
if (entries.length === 0) {
  fail("Manifest içinden hiçbir eser kaydı okunamadı.");
}
for (const imagePath of allImagePaths) {
  if (!declaredPaths.has(imagePath)) {
    // Try to report a missing association; this means the parser or file format changed.
    fail(`Manifest kaydı ayrıştırılamadı (id/aspect bulunamadı): ${imagePath}`);
  }
}

// ---- Files in public/collection --------------------------------------------
const allowedExt = new Set([".jpg", ".jpeg", ".png", ".webp"]);
let collectionFiles = [];
try {
  collectionFiles = fs
    .readdirSync(collectionDir)
    .filter((name) => allowedExt.has(path.extname(name).toLowerCase()));
} catch (error) {
  fail(`public/collection okunamadı: ${error.message}`);
}

const fileSet = new Set(collectionFiles);
console.log(`public/collection dosyaları: ${collectionFiles.length}\n`);

// ---- Checks -----------------------------------------------------------------
console.log("1) Manifest görselleri public/collection içinde");
const duplicates = new Set();
const seenPaths = new Set();
for (const entry of entries) {
  const filename = path.posix.basename(entry.image);
  if (seenPaths.has(entry.image)) {
    duplicates.add(entry.image);
    fail(`DUPLICATE manifest görseli: ${entry.image} (${entry.id})`);
    continue;
  }
  seenPaths.add(entry.image);

  if (!entry.image.startsWith("/collection/")) {
    fail(`Beklenmeyen yol: ${entry.id} → ${entry.image}`);
    continue;
  }
  if (!fileSet.has(filename)) {
    const caseInsensitive = collectionFiles.find(
      (name) => name.toLowerCase() === filename.toLowerCase(),
    );
    if (caseInsensitive) {
      fail(`CASE MISMATCH: ${entry.id} → "${filename}" (diskteki: "${caseInsensitive}")`);
    } else {
      fail(`MISSING: ${entry.id} → ${filename}`);
    }
    continue;
  }
  ok(`${entry.id}: ${filename}`);
}

console.log("\n2) Görsel imzası, boyut, çözünürlük ve aspect");
const aspectBuckets = {};
for (const entry of entries) {
  const filename = path.posix.basename(entry.image);
  const filePath = path.join(collectionDir, filename);
  if (!fs.existsSync(filePath)) continue;

  const ext = path.extname(filename).toLowerCase();
  if (!allowedExt.has(ext)) {
    fail(`UNEXPECTED EXTENSION: ${entry.id} → ${filename}`);
    continue;
  }
  const stat = fs.statSync(filePath);
  if (stat.size < 1000) {
    fail(`VERY SMALL FILE: ${entry.id} → ${filename} (${stat.size} bytes)`);
  }
  const buffer = fs.readFileSync(filePath);
  const size = readImageSize(buffer, ext);
  if (!size) {
    fail(`INVALID IMAGE HEADER: ${entry.id} → ${filename}`);
    continue;
  }
  const actualAspect = size.width / size.height;
  if (!(entry.aspect > 0.3 && entry.aspect < 4)) {
    fail(`ASPECT OUT OF RANGE: ${entry.id} → ${entry.aspect}`);
  }
  if (Math.abs(actualAspect - entry.aspect) > 0.02) {
    fail(
      `ASPECT MISMATCH: ${entry.id} → manifest ${entry.aspect} vs gerçek ${actualAspect.toFixed(3)} (${size.width}×${size.height})`,
    );
  }
  const bucket = entry.aspect.toFixed(2);
  aspectBuckets[bucket] = (aspectBuckets[bucket] || 0) + 1;
  console.log(`  ✓ ${entry.id}: ${size.width}×${size.height}, aspect ${actualAspect.toFixed(3)} (manifest ${entry.aspect})`);
}

console.log("\n3) Referans görselleri");
for (const ref of REFERENCE_IMAGES) {
  const filename = path.posix.basename(ref);
  if (!fileSet.has(filename)) {
    fail(`MISSING REFERENCE: ${ref}`);
  } else {
    ok(`${filename}`);
  }
}

// ---- Summary ----------------------------------------------------------------
const requiredFiles = new Set([
  ...entries.map((entry) => path.posix.basename(entry.image)),
  ...REFERENCE_IMAGES.map((ref) => path.posix.basename(ref)),
]);
const extras = collectionFiles.filter((name) => !requiredFiles.has(name));

console.log("\n=== ÖZET ===");
console.log(`Manifest eser sayısı:          ${entries.length}`);
console.log(`public/collection dosya sayısı: ${collectionFiles.length}`);
console.log(`Eksik/hatalı kayıt:            ${failures}`);
console.log(`Aspect dağılımı:               ${JSON.stringify(aspectBuckets)}`);
if (extras.length > 0) {
  console.log(`Manifestte olmayan ek dosyalar: ${extras.join(", ")}`);
}

if (failures > 0) {
  console.log("\nHATA AYRINTILARI:");
  for (const detail of failureDetails) console.log(`  - ${detail}`);
  console.log("\nFAILED: verify-collection-assets hatalarla sonlandı.");
  process.exit(1);
}

console.log("\nPASSED: Tüm manifest görselleri public/collection içinde doğrulandı.");
process.exit(0);
