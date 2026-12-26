#!/usr/bin/env node
// Image weight budget + optimiser for a site.
//
//   node _scripts/optimize-images.mjs <slug> --check     report files over budget, exit 1 if any (used by /wm-preflight)
//   node _scripts/optimize-images.mjs <slug> --write     convert PNG/JPEG photos over budget to WebP, rewrite references,
//                                                        delete the originals (git keeps them)
//
// Budget (override with --max-kb, --max-width): a raster image over 150 KB is converted to WebP, width capped at 1600 px.
// Never converted: files named in wiring.json "perf.keep" (e.g. og images, favicons) and anything under 150 KB.
// Reference rewrite: every "images/<rel>.png|jpg|jpeg" string in sites/<slug>/src and public is pointed at the .webp.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const slug = args.find(a => !a.startsWith('--'));
const flag = n => args.includes('--' + n);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? Number(args[i + 1]) : d; };
if (!slug || (!flag('check') && !flag('write'))) {
  console.error('usage: optimize-images.mjs <slug> --check|--write [--max-kb 150] [--max-width 1600]');
  process.exit(2);
}
const maxBytes = opt('max-kb', 150) * 1024, maxWidth = opt('max-width', 1600);
const site = path.join(root, 'sites', slug);
const imgDir = path.join(site, 'public', 'images');
if (!fs.existsSync(imgDir)) { console.log(`no public/images in ${slug}: nothing to do`); process.exit(0); }
let keep = [];
try { keep = JSON.parse(fs.readFileSync(path.join(site, 'wiring.json'), 'utf8')).perf?.keep ?? []; } catch {}

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const over = walk(imgDir)
  .filter(f => /\.(png|jpe?g)$/i.test(f) && fs.statSync(f).size > maxBytes)
  .filter(f => !keep.includes(path.relative(path.join(site, 'public'), f)));

if (!over.length) { console.log(`✓ ${slug}: no raster image over ${maxBytes / 1024} KB`); process.exit(0); }

if (flag('check')) {
  for (const f of over) console.log(`✗ ${path.relative(site, f)}  ${(fs.statSync(f).size / 1024).toFixed(0)} KB  (run: node _scripts/optimize-images.mjs ${slug} --write)`);
  console.log(`${over.length} image(s) over the ${maxBytes / 1024} KB budget`);
  process.exit(1);
}

const srcFiles = [...walk(path.join(site, 'src')), ...walk(path.join(site, 'public')).filter(f => /\.(html|css|svg|json|txt|xml)$/.test(f))]
  .filter(f => /\.(astro|md|mdx|ts|js|mjs|json|css|html|svg)$/.test(f));
let before = 0, after = 0;
for (const f of over) {
  const out = f.replace(/\.(png|jpe?g)$/i, '.webp');
  const meta = await sharp(f).metadata();
  const buf = await sharp(f).resize({ width: Math.min(meta.width ?? maxWidth, maxWidth), withoutEnlargement: true })
    .webp({ quality: 80, effort: 5, alphaQuality: 90 }).toBuffer();
  const b = fs.statSync(f).size;
  if (buf.length >= b) { console.log(`= ${path.relative(site, f)} stays (WebP not smaller)`); continue; }
  fs.writeFileSync(out, buf);
  fs.rmSync(f);
  before += b; after += buf.length;
  const rel = path.relative(imgDir, f).split(path.sep).join('/');
  const relNew = rel.replace(/\.(png|jpe?g)$/i, '.webp');
  for (const s of srcFiles) {
    const t = fs.readFileSync(s, 'utf8');
    const re = new RegExp('(?<![A-Za-z0-9_-])' + rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    if (re.test(t)) fs.writeFileSync(s, t.replace(re, relNew));
  }
  console.log(`→ ${rel}  ${(b / 1024).toFixed(0)} KB → ${(buf.length / 1024).toFixed(0)} KB`);
}
console.log(`saved ${((before - after) / 1024).toFixed(0)} KB`);
