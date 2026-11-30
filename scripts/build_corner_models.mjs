/**
 * scripts/build_corner_models.mjs
 *
 * Profil chizmasi (_profil/karniz-XXX.webp) dan haqiqiy ichki burchak (90°, 45° miter)
 * 3D modelini quradi: ikki yelka (A: +X, B: +Z), burchakda umumiy miter.
 * Chiqish: downloads/DK-XXX.obj, DK-XXX.stl, model.glb
 *
 * Ishlatish: node scripts/build_corner_models.mjs 002,003,004,005,011
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import earcut from 'earcut';

const require = createRequire(import.meta.url);
const obj2gltf = require('obj2gltf');

const ROOT = path.resolve('.');
const PROFIL = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/karniz-profil.json'), 'utf8'));
const ARM = 600; // mm, har bir yelka uzunligi

// ── Profil konturini chizmadan ajratib olish ────────────────────────────────
function boxMorph(bin, W, H, r, dilate) {
  const I = new Int32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      row += bin[y * W + x];
      I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row;
    }
  }
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(W - 1, x + r), y0 = Math.max(0, y - r), y1 = Math.min(H - 1, y + r);
      const s = I[(y1 + 1) * (W + 1) + x1 + 1] - I[y0 * (W + 1) + x1 + 1] - I[(y1 + 1) * (W + 1) + x0] + I[y0 * (W + 1) + x0];
      out[y * W + x] = dilate ? (s > 0 ? 1 : 0) : s === (x1 - x0 + 1) * (y1 - y0 + 1) ? 1 : 0;
    }
  return out;
}
function largestCC(mask, W, H) {
  const lab = new Int32Array(W * H);
  let best = 0, bestId = 0, id = 0;
  const st = [];
  for (let i = 0; i < W * H; i++)
    if (mask[i] && !lab[i]) {
      id++; let cnt = 0; st.length = 0; st.push(i); lab[i] = id;
      while (st.length) {
        const c = st.pop(); cnt++;
        const x = c % W, y = (c / W) | 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx, ny = y + dy;
            if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const ni = ny * W + nx;
            if (mask[ni] && !lab[ni]) { lab[ni] = id; st.push(ni); }
          }
      }
      if (cnt > best) { best = cnt; bestId = id; }
    }
  const out = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if (lab[i] === bestId) out[i] = 1;
  return out;
}
function traceBoundary(mask, W, H) {
  let sx = -1, sy = -1;
  outer: for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y * W + x]) { sx = x; sy = y; break outer; }
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x] ? 1 : 0);
  const pts = [[sx, sy]];
  let cx = sx, cy = sy, d = 6, guard = 0;
  while (guard++ < 2000000) {
    let found = false;
    for (let k = 0; k < 8; k++) {
      const nd = (d + 6 + k) % 8;
      const nx = cx + dirs[nd][0], ny = cy + dirs[nd][1];
      if (at(nx, ny)) { cx = nx; cy = ny; d = nd; found = true; break; }
    }
    if (!found || (cx === sx && cy === sy)) break;
    pts.push([cx, cy]);
  }
  return pts;
}
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const dist = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
    if (!l) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  };
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = dist(pts[i], pts[a], pts[b]); if (d > md) { md = d; mi = i; } }
    if (md > eps && mi > 0) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

async function extractPolygon(kod) {
  const file = path.join(ROOT, `public/images/karnizlar/_profil/${kod}.webp`);
  const { data, info } = await sharp(file).flatten({ background: '#fff' }).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const dark = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) dark[i] = (data[i * C] + data[i * C + 1] + data[i * C + 2]) / 3 < 175 ? 1 : 0;
  const closeD = boxMorph(dark, W, H, 1, true);
  const lab = new Int32Array(W * H);
  const sizes = [0];
  let compId = 0;
  const st = [];
  for (let i = 0; i < W * H; i++) {
    if (!closeD[i] && !lab[i]) {
      compId++; let cnt = 0; st.length = 0; st.push(i); lab[i] = compId;
      while (st.length) {
        const c = st.pop(); cnt++;
        const x = c % W, y = (c / W) | 0;
        if (x > 0 && !closeD[c - 1] && !lab[c - 1]) { lab[c - 1] = compId; st.push(c - 1); }
        if (x < W - 1 && !closeD[c + 1] && !lab[c + 1]) { lab[c + 1] = compId; st.push(c + 1); }
        if (y > 0 && !closeD[c - W] && !lab[c - W]) { lab[c - W] = compId; st.push(c - W); }
        if (y < H - 1 && !closeD[c + W] && !lab[c + W]) { lab[c + W] = compId; st.push(c + W); }
      }
      sizes.push(cnt);
    }
  }
  let solid = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) solid[i] = lab[i] > 0 && sizes[lab[i]] > 25000 ? 0 : 1;
  solid = boxMorph(boxMorph(solid, W, H, 5, false), W, H, 5, true);
  solid = largestCC(solid, W, H);
  solid = boxMorph(solid, W, H, 1, false);
  const poly = rdp(traceBoundary(solid, W, H), 1.5);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const { w, h } = PROFIL[kod];
  // u: devordan xonaga (mm), v: shiftdan pastga (mm)
  return poly.map(([px, py]) => [((px - x0) / (x1 - x0)) * w, ((py - y0) / (y1 - y0)) * h]);
}

// ── Burchak geometriyasi (Dikart 4-halqali standart: DK-006..083 bilan 100% bir xil) ──
function buildCorner(prof) {
  let pts = prof.filter((p, i) => {
    const q = prof[(i + 1) % prof.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3;
  });
  const N = pts.length;
  const flat = pts.flat();
  const cap = earcut(flat);

  // 4 ta halqa:
  // Ring 0: o'ng uchi (X = 551.45, Z = -173.55 + u)
  // Ring 1: 1-burchak 45° miter (X = -40.90 + u, Z = -173.55 + u)
  // Ring 2: 2-burchak 45° miter (X = -40.90 + u, Z = 45.10 + u)
  // Ring 3: chap uchi (X = -693.96, Z = 45.10 + u)
  const V = [];
  for (const [u, v] of pts) V.push([551.45, -v, -173.55 + u]);     // 0..N-1
  for (const [u, v] of pts) V.push([-40.90 + u, -v, -173.55 + u]); // N..2N-1
  for (const [u, v] of pts) V.push([-40.90 + u, -v, 45.10 + u]);   // 2N..3N-1
  for (const [u, v] of pts) V.push([-693.96, -v, 45.10 + u]);      // 3N..4N-1

  const F = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    for (const r of [0, 1, 2]) {
      const a = r * N + i, b = r * N + j, c = (r + 1) * N + j, d = (r + 1) * N + i;
      F.push([a, b, c], [a, c, d]);
    }
  }
  for (let t = 0; t < cap.length; t += 3) {
    F.push([cap[t], cap[t + 1], cap[t + 2]]);
    F.push([3 * N + cap[t], 3 * N + cap[t + 1], 3 * N + cap[t + 2]]);
  }

  // Yo'nalishni izchil qilish (manifold orientatsiya)
  const edgeMap = new Map();
  const key = (a, b) => `${a}_${b}`;
  F.forEach((f, fi) => {
    for (let k = 0; k < 3; k++) {
      const a = f[k], b = f[(k + 1) % 3];
      const kk = a < b ? key(a, b) : key(b, a);
      if (!edgeMap.has(kk)) edgeMap.set(kk, []);
      edgeMap.get(kk).push(fi);
    }
  });
  const dirOf = (f, a, b) => {
    for (let k = 0; k < 3; k++) if (f[k] === a && f[(k + 1) % 3] === b) return 1;
    return -1;
  };
  const visited = new Array(F.length).fill(false);
  for (let s = 0; s < F.length; s++) {
    if (visited[s]) continue;
    visited[s] = true;
    const q = [s];
    while (q.length) {
      const fi = q.pop();
      const f = F[fi];
      for (let k = 0; k < 3; k++) {
        const a = f[k], b = f[(k + 1) % 3];
        const kk = a < b ? key(a, b) : key(b, a);
        for (const gi of edgeMap.get(kk)) {
          if (gi === fi || visited[gi]) continue;
          if (dirOf(F[gi], a, b) === 1) F[gi] = [F[gi][0], F[gi][2], F[gi][1]];
          visited[gi] = true;
          q.push(gi);
        }
      }
    }
  }
  // Hajm ishorasi (tashqariga qarasin)
  let vol = 0;
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c];
    vol += (A[0] * (B[1] * C[2] - B[2] * C[1]) - A[1] * (B[0] * C[2] - B[2] * C[0]) + A[2] * (B[0] * C[1] - B[1] * C[0])) / 6;
  }
  if (vol < 0) for (let i = 0; i < F.length; i++) F[i] = [F[i][0], F[i][2], F[i][1]];

  // Markazlash
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const p of V) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); }
  const c = mn.map((m, k) => (m + mx[k]) / 2);
  const R = V.map((p) => p.map((x, k) => x - c[k]));
  return { V: R, F };
}

function normals(V, F) {
  const N = V.map(() => [0, 0, 0]);
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[i][k] += n[k];
  }
  return N.map((n) => { const l = Math.hypot(...n) || 1; return n.map((x) => x / l); });
}

// Qattiq qirralar uchun: har bir uchburchak o'z vertexlari bilan (flat shading)
function toObj(V, F, name) {
  const lines = [`# Dikart ${name} burchak modeli (mm)`, `o ${name}`];
  let vi = 1;
  const faces = [];
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n);
    if (l < 1e-9) continue;
    const nn = n.map((x) => x / l);
    for (const P of [A, B, C]) lines.push(`v ${P[0].toFixed(3)} ${P[1].toFixed(3)} ${P[2].toFixed(3)}`);
    for (let k = 0; k < 3; k++) lines.push(`vn ${nn[0].toFixed(4)} ${nn[1].toFixed(4)} ${nn[2].toFixed(4)}`);
    faces.push(`f ${vi}//${vi} ${vi + 1}//${vi + 1} ${vi + 2}//${vi + 2}`);
    vi += 3;
  }
  return lines.concat(faces).join('\n') + '\n';
}

function toStl(V, F) {
  const buf = Buffer.alloc(84 + F.length * 50);
  buf.write('Dikart Cornice Binary STL', 0, 'ascii');
  buf.writeUInt32LE(F.length, 80);
  let o = 84;
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n) || 1;
    [n[0] / l, n[1] / l, n[2] / l, ...A, ...B, ...C].forEach((x, i) => buf.writeFloatLE(x, o + i * 4));
    o += 50;
  }
  return buf;
}

const ids = (process.argv[2] || '002,003,004,005,011').split(',');
for (const id of ids) {
  const kod = `karniz-${id.padStart(3, '0')}`;
  const dk = `DK-${id.padStart(3, '0')}`;
  const prof = await extractPolygon(kod);
  const { V, F } = buildCorner(prof);
  const dir = path.join(ROOT, 'public/products', kod);
  const dl = path.join(dir, 'downloads');
  fs.mkdirSync(dl, { recursive: true });
  const obj = toObj(V, F, dk);
  fs.writeFileSync(path.join(dl, `${dk}.obj`), obj);
  fs.writeFileSync(path.join(dl, `${dk}.stl`), toStl(V, F));
  const glb = await obj2gltf(path.join(dl, `${dk}.obj`), { binary: true, doubleSidedMaterial: true });
  fs.writeFileSync(path.join(dir, 'model.glb'), glb);
  console.log(`✓ ${kod}: ${prof.length} nuqta, ${F.length} uchburchak, glb ${Math.round(glb.length / 1024)} KB`);
}
