/* Build the PWA icons with Node and zlib only. No image tools required.
   Run: node scripts/make-icons.mjs */
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const BG = [7, 11, 18];
const GLOW = [30, 96, 140];
const ICE = [125, 211, 252];

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const name = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([len, name, data, crc]);
}

function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const dist = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
};

function cover(d, half) {
  return Math.max(0, Math.min(1, (half - d) * 1.6 + 0.5));
}

function render(size, padding) {
  const SS = 2;
  const S = size * SS;
  const data = Buffer.alloc(size * size * 4);
  const radius = S * 0.22;
  const cx = S / 2;
  const cy = S / 2;
  const arm = S * 0.36 * padding;
  const lineHalf = S * 0.022 * padding;
  const branchHalf = S * 0.016 * padding;
  const branchAt = [0.46, 0.66, 0.82];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < SS; sy += 1) {
        for (let sx = 0; sx < SS; sx += 1) {
          const px = x * SS + sx + 0.5;
          const py = y * SS + sy + 0.5;
          const qx = Math.abs(px - cx) - (S / 2 - radius);
          const qy = Math.abs(py - cy) - (S / 2 - radius);
          const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
          if (outside > 0) continue;

          const t = Math.min(1, Math.hypot(px - cx, py - cy) / (S * 0.6));
          let cr = BG[0] + GLOW[0] * (1 - t) * 0.18;
          let cg = BG[1] + GLOW[1] * (1 - t) * 0.18;
          let cb = BG[2] + GLOW[2] * (1 - t) * 0.18;

          let ink = 0;
          for (let i = 0; i < 3; i += 1) {
            const ang = (Math.PI / 3) * i;
            const dx = Math.cos(ang) * arm;
            const dy = Math.sin(ang) * arm;
            ink = Math.max(ink, cover(dist(px, py, cx - dx, cy - dy, cx + dx, cy + dy), lineHalf));
            for (const dir of [-1, 1]) {
              for (const at of branchAt) {
                const baseX = cx + dir * dx * at;
                const baseY = cy + dir * dy * at;
                const branchAng = ang + (Math.PI / 3) * (dir > 0 ? 1 : -1);
                const bx = Math.cos(branchAng) * (S * 0.105 * padding);
                const by = Math.sin(branchAng) * (S * 0.105 * padding);
                ink = Math.max(ink, cover(dist(px, py, baseX, baseY, baseX + bx, baseY + by), branchHalf) * 0.92);
              }
            }
          }
          if (ink > 0) {
            cr = cr * (1 - ink) + ICE[0] * ink;
            cg = cg * (1 - ink) + ICE[1] * ink;
            cb = cb * (1 - ink) + ICE[2] * ink;
          }
          r += cr;
          g += cg;
          b += cb;
          a += 255;
        }
      }
      const n = SS * SS;
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(r / n);
      data[idx + 1] = Math.round(g / n);
      data[idx + 2] = Math.round(b / n);
      data[idx + 3] = Math.round(a / n);
    }
  }
  return png(size, data);
}

writeFileSync('public/icon-512.png', render(512, 1));
writeFileSync('public/icon-192.png', render(192, 1));
writeFileSync('public/apple-touch-icon.png', render(180, 1));
writeFileSync('public/icon-maskable-512.png', render(512, 0.72));
console.log('Icons written to public/');
