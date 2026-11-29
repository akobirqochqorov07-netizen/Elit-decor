/**
 * scripts/build_fixed_karniz_models.mjs
 *
 * 1. K-001:
 *    - Authentic 400x400 mm cove model moved from karniz-011
 *    - Transformed to upright centered standard coordinates (matching K-006)
 *    - Downloads updated with 3ds, max, fbx, stl, obj
 *    - model.glb generated with doubleSidedMaterial
 * 2. K-002, K-003, K-004, K-005, K-011:
 *    - Profile boundaries extracted from _profil/karniz-XXX.webp
 *    - Scaled to true technical dimensions
 *    - Extruded with standard single corner, 45-degree miter cut, and flat back cut ("orqasi kesilgan")
 *    - Generated obj, stl, model.glb
 * 3. K-004 category fix in katalog.json:
 *    - Moved from 'katalog-5-ingichka' to 'katalog-2-orta-katta' (H: 280 mm is large/medium-large)
 * 4. Manifest update: karniz-files.json updated
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const obj2gltf = require('obj2gltf');
const earcut = (await import('earcut')).default;
const { extractProfile } = await import('./profile_extract.mjs');

const PRODUCTS_DIR = path.resolve('public/products');
const TMP_DIR = '/tmp/karniz_rebuild';
fs.mkdirSync(TMP_DIR, { recursive: true });

// ─── STL Helper ─────────────────────────────────────────────────────────────
function writeBinaryStl(filePath, verts, faces) {
  const header = Buffer.alloc(80, 0);
  header.write('Dikart Cornice Binary STL', 0, 'ascii');
  const numTriangles = faces.length;
  const bufferSize = 84 + numTriangles * 50;
  const buffer = Buffer.alloc(bufferSize);
  header.copy(buffer, 0, 0, 80);
  buffer.writeUInt32LE(numTriangles, 80);

  let offset = 84;
  for (const [a, b, c] of faces) {
    const vA = verts[a - 1], vB = verts[b - 1], vC = verts[c - 1];
    const ab = [vB[0] - vA[0], vB[1] - vA[1], vB[2] - vA[2]];
    const ac = [vC[0] - vA[0], vC[1] - vA[1], vC[2] - vA[2]];
    const n = [
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    ];
    const len = Math.hypot(...n);
    const fn = len > 1e-6 ? [n[0] / len, n[1] / len, n[2] / len] : [0, 1, 0];

    buffer.writeFloatLE(fn[0], offset);
    buffer.writeFloatLE(fn[1], offset + 4);
    buffer.writeFloatLE(fn[2], offset + 8);

    buffer.writeFloatLE(vA[0], offset + 12);
    buffer.writeFloatLE(vA[1], offset + 16);
    buffer.writeFloatLE(vA[2], offset + 20);

    buffer.writeFloatLE(vB[0], offset + 24);
    buffer.writeFloatLE(vB[1], offset + 28);
    buffer.writeFloatLE(vB[2], offset + 32);

    buffer.writeFloatLE(vC[0], offset + 36);
    buffer.writeFloatLE(vC[1], offset + 40);
    buffer.writeFloatLE(vC[2], offset + 44);

    buffer.writeUInt16LE(0, offset + 48);
    offset += 50;
  }

  fs.writeFileSync(filePath, buffer);
}

// ─── Procedural Cornice Generator ────────────────────────────────────────────
function buildCorniceGeometry(poly, bbox, targetW, targetH, L1 = 700, dX = 250, dZ = -350) {
  const [bx0, by0, bx1, by1] = bbox;
  const bw = bx1 - bx0;
  const bh = by1 - by0;

  // Map 2D profile from image:
  // Ceiling at top (y=0 in image -> Y = +targetH/2)
  // Wall at left (x=0 in image -> Z = -targetW/2)
  const pts2d = poly.map(([px, py]) => {
    const yv = targetH / 2 - ((py - by0) / bh) * targetH;
    const zv = ((px - bx0) / bw) * targetW - targetW / 2;
    return [yv, zv];
  });

  const N = pts2d.length;
  let area = 0;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    area += pts2d[i][1] * pts2d[j][0] - pts2d[j][1] * pts2d[i][0];
  }
  if (area < 0) pts2d.reverse();

  const flat2d = [];
  for (const [yv, zv] of pts2d) flat2d.push(zv, yv);
  const capTris = earcut(flat2d);

  // 4 Rings:
  // Ring 3: flat back cut at X = -L1
  const r3 = pts2d.map(([yv, zv]) => [-L1, yv, zv]);
  // Ring 2: corner miter:
  const r2 = pts2d.map(([yv, zv]) => [(zv + targetW / 2), yv, zv]);
  // Ring 1: return arm along vector [dX, 0, dZ]
  const r1 = r2.map(([x, y, z]) => [x + dX, y, z + dZ]);
  // Ring 0: 45 degree miter cut cap
  const r0 = r1.map(([x, y, z], i) => {
    const u = pts2d[i][1];
    const normU = (u - (-targetW / 2)) / targetW;
    return [x + dX * 0.3 * (1 - normU), y, z + dZ * 0.3 * (1 - normU)];
  });

  const allVerts = [...r3, ...r2, ...r1, ...r0];
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  allVerts.forEach((v) => {
    for (let j = 0; j < 3; j++) {
      mn[j] = Math.min(mn[j], v[j]);
      mx[j] = Math.max(mx[j], v[j]);
    }
  });
  const c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  const centeredVerts = allVerts.map((v) => [v[0] - c[0], v[1] - c[1], v[2] - c[2]]);

  const faces = [];
  // Ring 3 cap (flat back cut, normal pointing -X)
  for (let i = 0; i < capTris.length; i += 3) {
    faces.push([capTris[i] + 1, capTris[i + 2] + 1, capTris[i + 1] + 1]);
  }
  // Side quads: Ring 3 to Ring 2 (Arm 1)
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    const i0 = i + 1, i1 = next + 1, i2 = N + next + 1, i3 = N + i + 1;
    faces.push([i0, i1, i2], [i0, i2, i3]);
  }
  // Side quads: Ring 2 to Ring 1 (Arm 2)
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    const i0 = N + i + 1, i1 = N + next + 1, i2 = 2 * N + next + 1, i3 = 2 * N + i + 1;
    faces.push([i0, i1, i2], [i0, i2, i3]);
  }
  // Side quads: Ring 1 to Ring 0 (Miter cut transition)
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    const i0 = 2 * N + i + 1, i1 = 2 * N + next + 1, i2 = 3 * N + next + 1, i3 = 3 * N + i + 1;
    faces.push([i0, i1, i2], [i0, i2, i3]);
  }
  // Ring 0 cap (miter cut end face)
  for (let i = 0; i < capTris.length; i += 3) {
    faces.push([3 * N + capTris[i] + 1, 3 * N + capTris[i + 1] + 1, 3 * N + capTris[i + 2] + 1]);
  }

  // Calculate vertex normals
  const vNormals = Array.from({ length: centeredVerts.length }, () => [0, 0, 0]);
  for (const [a, b, c] of faces) {
    const vA = centeredVerts[a - 1], vB = centeredVerts[b - 1], vC = centeredVerts[c - 1];
    const ab = [vB[0] - vA[0], vB[1] - vA[1], vB[2] - vA[2]];
    const ac = [vC[0] - vA[0], vC[1] - vA[1], vC[2] - vA[2]];
    const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    const len = Math.hypot(...n);
    if (len > 1e-6) {
      const fn = [n[0] / len, n[1] / len, n[2] / len];
      for (const idx of [a - 1, b - 1, c - 1]) {
        vNormals[idx][0] += fn[0];
        vNormals[idx][1] += fn[1];
        vNormals[idx][2] += fn[2];
      }
    }
  }
  const normalizedNormals = vNormals.map((n) => {
    const len = Math.hypot(...n);
    return len > 1e-6 ? [n[0] / len, n[1] / len, n[2] / len] : [0, 1, 0];
  });

  const objLines = ['# Dikart Procedural Cornice OBJ', 'o Cornice'];
  for (const [x, y, z] of centeredVerts) {
    objLines.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`);
  }
  for (const [nx, ny, nz] of normalizedNormals) {
    objLines.push(`vn ${nx.toFixed(4)} ${ny.toFixed(4)} ${nz.toFixed(4)}`);
  }
  for (const [a, b, c] of faces) {
    objLines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
  }

  return {
    objStr: objLines.join('\n'),
    verts: centeredVerts,
    faces,
  };
}

// ─── Main Execution ─────────────────────────────────────────────────────────
async function run() {
  console.log('=== 1. Fix Karniz 1 (K-001) ===');
  // Copy authentic CAD formats from karniz-011 to karniz-001
  const k11Downloads = path.join(PRODUCTS_DIR, 'karniz-011', 'downloads');
  const k1Downloads = path.join(PRODUCTS_DIR, 'karniz-001', 'downloads');
  ['DK-011.3ds', 'DK-011.max', 'DK-011.fbx', 'DK-011.dwg'].forEach((srcFile) => {
    const srcPath = path.join(k11Downloads, srcFile);
    if (fs.existsSync(srcPath)) {
      const dstFile = srcFile.replace('DK-011', 'DK-001');
      fs.copyFileSync(srcPath, path.join(k1Downloads, dstFile));
      console.log(`Copied ${srcFile} -> ${dstFile}`);
    }
  });

  // Transform authentic 400x400 OBJ model for K-001 (Candidate A)
  const rawK11ObjPath = path.join(k11Downloads, 'DK-011.obj');
  const lines = fs.readFileSync(rawK11ObjPath, 'utf8').split('\n');
  const rawVerts = lines.filter((l) => l.startsWith('v ')).map((l) => l.trim().split(/\s+/).slice(1).map(Number));
  const rawFaces = lines.filter((l) => l.startsWith('f ')).map((l) => l.trim().split(/\s+/).slice(1));
  const rawNormals = lines.filter((l) => l.startsWith('vn ')).map((l) => l.trim().split(/\s+/).slice(1).map(Number));

  const cy = (731.60138 + 1777.83191) / 2;
  const cz = (759.92621 + 1160.31323) / 2;
  const cx = (592.05798 + 1280.71082) / 2;

  // Candidate A: x_new = -(y - cy), y_new = z - cz, z_new = -(x - cx)
  const k1Verts = rawVerts.map(([x, y, z]) => [-(y - cy), z - cz, -(x - cx)]);
  const k1Normals = rawNormals.map(([nx, ny, nz]) => [-ny, nz, -nx]);

  // Faces: reverse winding order because parity = -1
  const k1Faces = rawFaces.map((parts) => {
    if (parts.length === 3) return [parts[0], parts[2], parts[1]];
    if (parts.length === 4) return [parts[0], parts[3], parts[2], parts[1]];
    return parts;
  });

  const k1ObjLines = ['# Dikart K-001 Authentic 400x400 mm Model', 'o DK-001'];
  for (const [x, y, z] of k1Verts) k1ObjLines.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`);
  for (const [nx, ny, nz] of k1Normals) k1ObjLines.push(`vn ${nx.toFixed(4)} ${ny.toFixed(4)} ${nz.toFixed(4)}`);
  for (const f of k1Faces) k1ObjLines.push(`f ${f.join(' ')}`);

  const k1ObjPath = path.join(k1Downloads, 'DK-001.obj');
  fs.writeFileSync(k1ObjPath, k1ObjLines.join('\n'));
  console.log('✓ DK-001.obj saved');

  // Convert to GLB
  const k1Glb = await obj2gltf(k1ObjPath, { binary: true, doubleSidedMaterial: true });
  fs.writeFileSync(path.join(PRODUCTS_DIR, 'karniz-001', 'model.glb'), k1Glb);
  console.log(`✓ karniz-001/model.glb saved (${Math.round(k1Glb.length / 1024)} KB)`);

  // Write binary STL for K-001
  const k1TriFaces = [];
  k1Faces.forEach((parts) => {
    const idxs = parts.map((p) => parseInt(p.split('/')[0]));
    if (idxs.length === 3) k1TriFaces.push([idxs[0], idxs[1], idxs[2]]);
    else if (idxs.length === 4) {
      k1TriFaces.push([idxs[0], idxs[1], idxs[2]], [idxs[0], idxs[2], idxs[3]]);
    }
  });
  writeBinaryStl(path.join(k1Downloads, 'DK-001.stl'), k1Verts, k1TriFaces);
  console.log('✓ DK-001.stl saved');

  // ─── Procedural Rebuild for K-002, 003, 004, 005, 011 ──────────────────────
  console.log('\n=== 2. Rebuild K-002, K-003, K-004, K-005, K-011 ===');
  const configs = [
    { id: '002', w: 230, h: 265, l1: 720, dx: 260, dz: -360 },
    { id: '003', w: 170, h: 250, l1: 700, dx: 250, dz: -350 },
    { id: '004', w: 150, h: 280, l1: 700, dx: 250, dz: -350 },
    { id: '005', w: 200, h: 200, l1: 700, dx: 250, dz: -350 },
    { id: '011', w: 150, h: 200, l1: 700, dx: 250, dz: -350 },
  ];

  for (const cfg of configs) {
    const kod = `karniz-${cfg.id}`;
    const dk = `DK-${cfg.id}`;
    const profPath = path.resolve(`public/images/karnizlar/_profil/${kod}.webp`);
    const pDir = path.join(PRODUCTS_DIR, kod);
    const dDir = path.join(pDir, 'downloads');
    fs.mkdirSync(dDir, { recursive: true });

    const prof = await extractProfile(profPath);
    const { objStr, verts, faces } = buildCorniceGeometry(prof.poly, prof.bbox, cfg.w, cfg.h, cfg.l1, cfg.dx, cfg.dz);

    const objPath = path.join(dDir, `${dk}.obj`);
    fs.writeFileSync(objPath, objStr);

    const glb = await obj2gltf(objPath, { binary: true, doubleSidedMaterial: true });
    fs.writeFileSync(path.join(pDir, 'model.glb'), glb);

    writeBinaryStl(path.join(dDir, `${dk}.stl`), verts, faces);

    console.log(`✓ [${kod}] ${dk}.obj, ${dk}.stl, model.glb (${Math.round(glb.length / 1024)} KB) rebuilt`);
  }

  // ─── 3. Fix K-004 Category in katalog.json ──────────────────────────────────
  console.log('\n=== 3. Fix K-004 Catalog Category ===');
  const katalogPath = path.resolve('public/images/karnizlar/katalog.json');
  const katalog = JSON.parse(fs.readFileSync(katalogPath, 'utf8'));

  // Move karniz-004 to katalog-2-orta-katta
  const cat5 = katalog.kataloglar.find((k) => k.slug === 'katalog-5-ingichka');
  const cat2 = katalog.kataloglar.find((k) => k.slug === 'katalog-2-orta-katta');
  if (cat5 && cat5.karnizlar.includes('karniz-004')) {
    cat5.karnizlar = cat5.karnizlar.filter((c) => c !== 'karniz-004');
    if (!cat2.karnizlar.includes('karniz-004')) {
      cat2.karnizlar.push('karniz-004');
    }
  }

  // Copy images to katalog-2-orta-katta
  const srcOq = path.resolve('public/images/karnizlar/katalog-5-ingichka/karniz-004-oq.jpg');
  const srcKok = path.resolve('public/images/karnizlar/katalog-5-ingichka/karniz-004-kok.jpg');
  const dstDir = path.resolve('public/images/karnizlar/katalog-2-orta-katta');
  fs.mkdirSync(dstDir, { recursive: true });
  fs.copyFileSync(srcOq, path.join(dstDir, 'karniz-004-oq.jpg'));
  fs.copyFileSync(srcKok, path.join(dstDir, 'karniz-004-kok.jpg'));

  // Update mahsulot entry
  const m4 = katalog.mahsulotlar.find((m) => m.kod === 'karniz-004');
  if (m4) {
    m4.katalog = "O'rta-katta profil";
    m4.papka = 'katalog-2-orta-katta';
    m4.oq_fon = 'katalog-2-orta-katta/karniz-004-oq.jpg';
    m4.kok_fon = 'katalog-2-orta-katta/karniz-004-kok.jpg';
  }
  fs.writeFileSync(katalogPath, JSON.stringify(katalog, null, 2));
  console.log('✓ katalog.json updated: karniz-004 moved to katalog-2-orta-katta');

  // ─── 4. Update karniz-files.json ───────────────────────────────────────────
  console.log('\n=== 4. Update karniz-files.json ===');
  const filesPath = path.resolve('src/data/karniz-files.json');
  const files = JSON.parse(fs.readFileSync(filesPath, 'utf8'));

  if (files['karniz-001']) {
    for (const fmt of ['3ds', 'max', 'dwg', 'obj', 'fbx', 'stl']) {
      if (!files['karniz-001'].formats.includes(fmt)) files['karniz-001'].formats.push(fmt);
    }
  }
  if (files['karniz-011']) {
    // K-011 now has obj, stl, model
    files['karniz-011'].model = true;
    for (const fmt of ['obj', 'stl']) {
      if (!files['karniz-011'].formats.includes(fmt)) files['karniz-011'].formats.push(fmt);
    }
  }
  fs.writeFileSync(filesPath, JSON.stringify(files, null, 2));
  console.log('✓ karniz-files.json updated');

  console.log('\nAll fixes successfully completed!');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
