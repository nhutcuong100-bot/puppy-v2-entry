// Draw the Cutest Puppy — entry 2: "First snow puppy"
// A puppy in soft falling snow wears a red knitted scarf, a snowflake melting
// on its nose, rosy cheeks, looking up as snow falls. Drawn with code only:
// a tiny rasterizer (discs, rotated ellipses, rounded rects, polygons, thick
// lines) at 2x supersampling plus a hand-rolled PNG encoder. Node stdlib only.
// Writes exactly one file: <MAKEFUN_OUTPUT_DIR>/entry.png (1024x1024).
import { writeFileSync as w, mkdirSync as m } from "node:fs";
import { deflateSync as z } from "node:zlib";

const S = 1024, K = 2, W = S * K;
const B = new Uint8ClampedArray(W * W * 4);
type C = [number, number, number];

const FUR: C = [233, 179, 108], FD: C = [198, 138, 61], CR: C = [253, 239, 207];
const DK: C = [46, 31, 22], NS: C = [58, 42, 34], BL: C = [242, 161, 140];
const PK: C = [242, 139, 168], IN: C = [240, 190, 170], RD: C = [217, 79, 61];
const WH: C = [255, 255, 255];

function put(x: number, y: number, c: C, a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= W || a <= 0) return;
  const i = (y * W + x) * 4, u = 1 - a;
  B[i] = c[0] * a + B[i] * u; B[i + 1] = c[1] * a + B[i + 1] * u; B[i + 2] = c[2] * a + B[i + 2] * u;
  B[i + 3] = 255;
}

function disc(cx: number, cy: number, r: number, c: C, a = 1): void {
  cx *= K; cy *= K; r *= K;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(W - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy;
    if (dx * dx + dy * dy <= r * r) put(x, y, c, a);
  }
}

function elp(cx: number, cy: number, rx: number, ry: number, t: number, c: C, a = 1): void {
  cx *= K; cy *= K; rx *= K; ry *= K;
  const co = Math.cos(t), si = Math.sin(t), R = Math.max(rx, ry);
  const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R));
  const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(W - 1, Math.ceil(cy + R));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy;
    const u = (dx * co + dy * si) / rx, v = (-dx * si + dy * co) / ry;
    if (u * u + v * v <= 1) put(x, y, c, a);
  }
}

function rr(x: number, y: number, ww: number, h: number, r: number, c: C, a = 1): void {
  x *= K; y *= K; ww *= K; h *= K; r *= K;
  const x0 = Math.max(0, Math.floor(x)), x1 = Math.min(W - 1, Math.ceil(x + ww));
  const y0 = Math.max(0, Math.floor(y)), y1 = Math.min(W - 1, Math.ceil(y + h));
  for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
    const px = xx + .5, py = yy + .5;
    const nx = Math.max(x + r, Math.min(px, x + ww - r));
    const ny = Math.max(y + r, Math.min(py, y + h - r));
    const dx = px - nx, dy = py - ny;
    if (dx * dx + dy * dy <= r * r) put(xx, yy, c, a);
  }
}

function pg(P: [number, number][], c: C, a = 1): void {
  const Q = P.map(([x, y]) => [x * K, y * K] as [number, number]);
  let x0 = W, x1 = 0, y0 = W, y1 = 0;
  for (const [x, y] of Q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(W - 1, Math.ceil(x1));
  y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(W - 1, Math.ceil(y1));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + .5, py = y + .5;
    let ins = false;
    for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) {
      const [xi, yi] = Q[i], [xj, yj] = Q[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ins = !ins;
    }
    if (ins) put(x, y, c, a);
  }
}

function ln(x1: number, y1: number, x2: number, y2: number, wd: number, c: C, a = 1): void {
  x1 *= K; y1 *= K; x2 *= K; y2 *= K; wd *= K;
  const r = wd / 2;
  const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - r)), xb = Math.min(W - 1, Math.ceil(Math.max(x1, x2) + r));
  const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - r)), yb = Math.min(W - 1, Math.ceil(Math.max(y1, y2) + r));
  const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
  for (let y = y0; y <= yb; y++) for (let x = x0; x <= xb; x++) {
    const px = x + .5, py = y + .5;
    let t = ((px - x1) * dx + (py - y1) * dy) / L2;
    t = Math.max(0, Math.min(1, t));
    const ex = x1 + t * dx - px, ey = y1 + t * dy - py;
    if (ex * ex + ey * ey <= r * r) put(x, y, c, a);
  }
}

function spin(cx: number, cy: number, a: number, P: [number, number][]): [number, number][] {
  const co = Math.cos(a), si = Math.sin(a);
  return P.map(([x, y]) => {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * co - dy * si, cy + dx * si + dy * co] as [number, number];
  });
}

function flake(x: number, y: number, r: number, a: number): void {
  for (let k = 0; k < 3; k++) {
    const t = (k * Math.PI) / 3;
    ln(x - r * Math.cos(t), y - r * Math.sin(t), x + r * Math.cos(t), y + r * Math.sin(t), 4, WH, a);
  }
}

function eye(cx: number, cy: number, r: number, dy: number): void {
  disc(cx, cy, r, WH);
  disc(cx, cy + dy, r * .78, DK);
  disc(cx + r * .28, cy + dy - r * .3, r * .3, WH);
  disc(cx - r * .26, cy + dy + r * .28, r * .13, WH);
}

function paw(cx: number, cy: number, rx: number, ry: number): void {
  elp(cx, cy, rx, ry, 0, FUR);
  for (const d of [-rx * .45, 0, rx * .45])
    ln(cx + d, cy - ry * .45, cx + d, cy + ry * .35, 4, [120, 82, 40], .55);
  disc(cx, cy + ry * .45, 7, [214, 130, 120], .7);
}

let T: Int32Array | undefined;
function crc(b: Buffer): number {
  if (!T) {
    T = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      T[n] = c;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function ck(type: string, d: Buffer): Buffer {
  const l = Buffer.alloc(4);
  l.writeUInt32BE(d.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), d]);
  const cr = Buffer.alloc(4);
  cr.writeUInt32BE(crc(td));
  return Buffer.concat([l, td, cr]);
}

function png(): Buffer {
  const raw = Buffer.alloc(S * (1 + S * 3));
  for (let y = 0; y < S; y++) {
    raw[y * (1 + S * 3)] = 0;
    for (let x = 0; x < S; x++) {
      let r = 0, g = 0, b = 0;
      for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) {
        const i = ((y * K + dy) * W + (x * K + dx)) * 4;
        r += B[i]; g += B[i + 1]; b += B[i + 2];
      }
      const o = y * (1 + S * 3) + 1 + x * 3;
      raw[o] = r / (K * K); raw[o + 1] = g / (K * K); raw[o + 2] = b / (K * K);
    }
  }
  const h = Buffer.alloc(13);
  h.writeUInt32BE(S, 0); h.writeUInt32BE(S, 4);
  h[8] = 8; h[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    ck("IHDR", h),
    ck("IDAT", z(raw, { level: 9 })),
    ck("IEND", Buffer.alloc(0)),
  ]);
}

// sky: pale blue gradient, top to bottom
for (let y = 0; y < W; y++) {
  const t = y / W;
  const r = 220 + (191 - 220) * t, g = 235 + (217 - 235) * t, b = 247 + (238 - 247) * t;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    B[i] = r; B[i + 1] = g; B[i + 2] = b; B[i + 3] = 255;
  }
}

// falling snow
const FL: [number, number, number][] = [
  [120, 140, 14], [260, 90, 10], [420, 160, 12], [700, 100, 14], [860, 200, 10],
  [930, 380, 12], [90, 420, 10], [220, 300, 9], [800, 330, 9], [640, 210, 8],
  [360, 520, 10], [920, 560, 11], [150, 640, 9], [760, 620, 8], [500, 120, 9],
];
for (const [x, y, r] of FL) flake(x, y, r, .85);

// snow ground
elp(512, 1000, 640, 190, 0, [244, 249, 253]);
elp(512, 990, 560, 150, 0, [226, 238, 248], .7);

// body under the scarf (top overlaps the scarf so nothing floats)
elp(512, 770, 205, 105, 0, FUR);

// head
disc(512, 420, 205, FUR);
elp(330, 480, 62, 128, -.3, FD);
elp(330, 480, 34, 94, -.3, IN);
elp(694, 480, 62, 128, .3, FD);
elp(694, 480, 34, 94, .3, IN);
// snow resting on ears and head
disc(322, 372, 16, WH, .95);
disc(700, 372, 14, WH, .95);
disc(470, 228, 8, WH, .9);
disc(560, 250, 7, WH, .9);
elp(512, 340, 112, 72, 0, CR, .85);
elp(512, 500, 130, 88, 0, CR);
eye(428, 412, 56, -10);
eye(596, 412, 56, -10);
elp(390, 520, 38, 22, 0, BL, .65);
elp(634, 520, 38, 22, 0, BL, .65);
elp(512, 492, 34, 24, 0, NS);
disc(502, 484, 7, WH, .85);
flake(512, 486, 10, 1); // one snowflake melting on the nose
ln(512, 516, 478, 542, 5, DK);
ln(512, 516, 546, 542, 5, DK);
elp(512, 550, 16, 10, 0, PK);

// red knitted scarf: band, stripe, knot, hanging tail with fringe
rr(330, 606, 364, 64, 20, RD);
rr(330, 622, 364, 10, 5, [240, 110, 92], .9);
disc(648, 638, 32, [190, 62, 48]);
pg(spin(660, 690, .5, [[640, 650], [682, 650], [682, 730], [640, 730]]), RD);
for (const [fx, fy] of spin(660, 690, .5, [[644, 730], [656, 730], [668, 730], [680, 730]]))
  ln(fx, fy, fx + 7, fy + 14, 5, RD);

// paws resting on the snow
paw(420, 838, 72, 40);
paw(604, 838, 72, 40);

const O = process.env.MAKEFUN_OUTPUT_DIR || "/output";
m(O, { recursive: true });
w(O + "/entry.png", png());
