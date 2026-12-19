/**
 * scripts/process_molding.mjs
 *
 * Molding94dona.rar dan barcha 94 ta moldingni 5K Ultra-HD tiniqlikda qayta ishlaydi,
 * OBJ -> GLB konvertatsiya qiladi va katalog.json, molding-files.json, molding-profil.json yaratadi.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const obj2gltf = require('obj2gltf');

const SRC = process.argv[2] || '/tmp/molding_extract';
const IMG = path.resolve('public/images/moldinglar');
const PRODUCTS = path.resolve('public/products');
const DATA = path.resolve('src/data');

const NAVY = { r: 21, g: 47, b: 64, alpha: 1 };
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

const GROUPS = [
  { id: 1, slug: 'mkatalog-1-katta', nomi: 'Katta profil', test: (h) => h >= 80 },
  { id: 2, slug: 'mkatalog-2-orta', nomi: "O'rta profil", test: (h) => h >= 45 && h < 80 },
  { id: 3, slug: 'mkatalog-3-ixcham', nomi: 'Ixcham profil', test: (h) => h < 45 },
];

for (const d of ['', '_full', '_cutout', '_oq', '_profil']) {
  fs.mkdirSync(path.join(IMG, d), { recursive: true });
}

function getObjDimensionsMm(objPath) {
  const lines = fs.readFileSync(objPath, 'utf8').split('\n');
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (const l of lines) {
    if (l.startsWith('v ')) {
      const parts = l.trim().split(/\s+/);
      const x = Number(parts[1]);
      const y = Number(parts[2]);
      const z = Number(parts[3]);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const sorted = [maxX - minX, maxY - minY, maxZ - minZ]
    .map((v) => Math.round(v))
    .sort((a, b) => a - b);
  // [depth, height, length]
  return { w: sorted[0], h: sorted[1] };
}

const folders = fs
  .readdirSync(SRC)
  .filter((f) => /^moulding_\d+$/.test(f))
  .sort();

console.log(`Topildi: ${folders.length} ta molding papkasi.`);

const filesManifest = {};
const profilMap = {};
const mahsulotlar = [];

for (const folder of folders) {
  const rawNum = folder.split('_')[1]; // e.g. '01'
  const num = parseInt(rawNum, 10);
  const pad3 = String(num).padStart(3, '0');
  const kod = `molding-${pad3}`;
  const displayKod = `M-${pad3}`;
  const dir = path.join(SRC, folder);

  const dirFiles = fs.readdirSync(dir);
  const blueFile = dirFiles.find((f) => /^Molding_\d+\.jpg$/i.test(f));
  const pngFile = dirFiles.find((f) => /^Molding_\d+\.png$/.test(f));
  const drawingFile = dirFiles.find((f) => /^moulding_\d+\.png$/.test(f));

  if (!blueFile || !pngFile) {
    console.warn(`[${kod}] Rasm topilmadi, o'tkazib yuborildi.`);
    continue;
  }

  const blue = path.join(dir, blueFile);
  const png = path.join(dir, pngFile);
  const drawing = drawingFile ? path.join(dir, drawingFile) : null;

  // 1. Ko'k fon: kartochka uchun (1600px) va Lightbox uchun 5K WebP
  await sharp(blue)
    .resize(1600, 1200, { fit: 'contain', background: NAVY })
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(path.join(IMG, `${kod}-kok.jpg`));

  await sharp(blue)
    .webp({ quality: 94, smartSubsample: false })
    .toFile(path.join(IMG, '_full', `${kod}.webp`));

  // 2. Shaffof fonsiz 5K WebP
  await sharp(png)
    .webp({ quality: 94, alphaQuality: 100, smartSubsample: false })
    .toFile(path.join(IMG, '_cutout', `${kod}.webp`));

  // 3. Oq fon: 5K WebP va 1600px JPEG
  const white5kBuf = await sharp(png).flatten({ background: WHITE }).toBuffer();

  await sharp(white5kBuf)
    .webp({ quality: 94, smartSubsample: false })
    .toFile(path.join(IMG, '_oq', `${kod}.webp`));

  await sharp(white5kBuf)
    .resize(1600, 1200, { fit: 'contain', background: WHITE })
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(path.join(IMG, `${kod}-oq.jpg`));

  // 4. Profil chizmasi
  if (drawing && fs.existsSync(drawing)) {
    await sharp(drawing).webp({ quality: 95 }).toFile(path.join(IMG, '_profil', `${kod}.webp`));
  }

  // 5. 3D fayllar va o'lchamlar
  const sub = path.join(dir, '3d');
  const subFiles = fs.existsSync(sub) ? fs.readdirSync(sub) : [];
  const dl = path.join(PRODUCTS, kod, 'downloads');
  fs.mkdirSync(dl, { recursive: true });
  const formats = [];
  for (const ext of ['3ds', 'max', 'obj']) {
    const f = subFiles.find((x) => x.toLowerCase().endsWith(`.${ext}`));
    if (!f) continue;
    fs.copyFileSync(path.join(sub, f), path.join(dl, `${displayKod}.${ext}`));
    formats.push(ext);
  }

  let dims = { w: null, h: null };
  if (formats.includes('obj')) {
    dims = getObjDimensionsMm(path.join(dl, `${displayKod}.obj`));
  }

  const glbPath = path.join(PRODUCTS, kod, 'model.glb');
  let model = fs.existsSync(glbPath);
  if (!model && formats.includes('obj')) {
    try {
      const glb = await obj2gltf(path.join(dl, `${displayKod}.obj`), {
        binary: true,
        checkTransparency: false,
      });
      fs.writeFileSync(glbPath, glb);
      model = true;
    } catch (e) {
      console.error(`[${kod}] GLB xato: ${e.message}`);
    }
  }

  filesManifest[kod] = { model, formats };

  const h = dims.h ?? 80;
  const w = dims.w ?? 20;
  profilMap[kod] = { w, h };

  const group = GROUPS.find((g) => g.test(h)) || GROUPS[1];
  const maxDim = Math.max(h, w);
  const narx_pm = Math.round(((maxDim / 10) * 2500) / 500) * 500;

  mahsulotlar.push({
    kod,
    korsatiladigan_kod: displayKod,
    katalog: group.nomi,
    papka: group.slug,
    kok_fon: `${kod}-kok.jpg`,
    oq_fon: `${kod}-oq.jpg`,
    balandlik_mm: h,
    kenglik_mm: w,
    chuqurlik_mm: w,
    birlik: 'p.m.',
    uzunlik_m: 2.0,
    ogirlik_kg: null,
    material: 'Gips G-16',
    narx_pm,
  });

  if (num % 10 === 0 || num === folders.length) {
    console.log(`  Qayta ishlandi: ${num}/${folders.length} (${kod}: ${h}x${w} mm)`);
  }
}

const kataloglar = GROUPS.map((g) => ({
  id: g.id,
  slug: g.slug,
  nomi: g.nomi,
  karnizlar: mahsulotlar.filter((m) => m.papka === g.slug).map((m) => m.kod),
}));

fs.writeFileSync(
  path.join(IMG, 'katalog.json'),
  JSON.stringify({ kataloglar, mahsulotlar }, null, 2)
);
fs.writeFileSync(path.join(DATA, 'molding-files.json'), JSON.stringify(filesManifest, null, 2));
fs.writeFileSync(path.join(DATA, 'molding-profil.json'), JSON.stringify(profilMap, null, 2));

console.log('TAYYOR! Jami:', mahsulotlar.length, 'ta molding.');
console.log(
  'Guruhlar:',
  kataloglar.map((k) => `${k.nomi}: ${k.karnizlar.length}`).join(', ')
);
