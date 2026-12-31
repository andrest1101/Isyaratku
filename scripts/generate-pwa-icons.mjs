import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = join(root, "public", "icons");

const NAVY = [10, 22, 52];
const YELLOW = [255, 200, 61];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function insideRoundedRect(x, y, cx, cy, halfW, halfH, radius) {
  const dx = Math.abs(x - cx) - halfW + radius;
  const dy = Math.abs(y - cy) - halfH + radius;
  if (dx > 0 && dy > 0) {
    return dx * dx + dy * dy <= radius * radius;
  }
  return dx <= 0 && dy <= 0;
}

function insideCapsule(x, y, x1, y1, x2, y2, radius) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;
  const t =
    lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSq));
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  return (x - px) ** 2 + (y - py) ** 2 <= radius * radius;
}

function insideHand(x, y) {
  const fingers = [
    [0.37, 0.37, 0.37, 0.59, 0.044],
    [0.465, 0.3, 0.465, 0.59, 0.046],
    [0.56, 0.335, 0.56, 0.59, 0.045],
    [0.65, 0.41, 0.65, 0.59, 0.041],
    [0.33, 0.62, 0.255, 0.53, 0.048],
  ];
  if (fingers.some(([x1, y1, x2, y2, r]) => insideCapsule(x, y, x1, y1, x2, y2, r))) {
    return true;
  }
  return insideRoundedRect(x, y, 0.505, 0.63, 0.19, 0.15, 0.075);
}

function renderIcon(size, scale = 1) {
  const buffer = Buffer.alloc(size * size * 4);
  const samples = 4;
  const total = samples * samples;
  const map = (value) => (value - 0.5) * scale + 0.5;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      let yellow = 0;
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const x = map((px + (sx + 0.5) / samples) / size);
          const y = map((py + (sy + 0.5) / samples) / size);
          if (insideHand(x, y)) {
            yellow += 1;
          }
        }
      }
      const ratio = yellow / total;
      const offset = (py * size + px) * 4;
      buffer[offset] = Math.round(NAVY[0] + (YELLOW[0] - NAVY[0]) * ratio);
      buffer[offset + 1] = Math.round(NAVY[1] + (YELLOW[1] - NAVY[1]) * ratio);
      buffer[offset + 2] = Math.round(NAVY[2] + (YELLOW[2] - NAVY[2]) * ratio);
      buffer[offset + 3] = 255;
    }
  }
  return encodePng(size, size, buffer);
}

function encodeIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = size >= 256 ? 0 : size;
  entry[1] = size >= 256 ? 0 : size;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

mkdirSync(outputDir, { recursive: true });

const targets = [
  { file: "icon-192.png", size: 192, scale: 1 },
  { file: "icon-512.png", size: 512, scale: 1 },
  { file: "icon-maskable-512.png", size: 512, scale: 0.82 },
  { file: "apple-touch-icon.png", size: 180, scale: 1 },
];

for (const target of targets) {
  const png = renderIcon(target.size, target.scale);
  writeFileSync(join(outputDir, target.file), png);
}

// favicon.ico 32x32 (PNG di dalam ICO) agar browser tidak menerima 404 di /favicon.ico.
const favicon = encodeIco(renderIcon(32, 1.05), 32);
writeFileSync(join(root, "src", "app", "favicon.ico"), favicon);
