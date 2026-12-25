#!/usr/bin/env node
// Fails when a built page or stylesheet points at a local asset that is not in the build output.
// Catches the case where images were converted (optimize-images.mjs) but a path is assembled in code
// (e.g. `team-${i}.png`) and so was not rewritten.
//   node _scripts/check-dist-assets.mjs <dist-dir>
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? '');
if (!process.argv[2] || !fs.existsSync(dist)) { console.error('usage: check-dist-assets.mjs <dist-dir>'); process.exit(2); }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(dist).filter(f => /\.(html|css)$/.test(f));
const missing = new Map();
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/(?:src|href|srcset)="(\/[^"#?\s]+\.(?:png|jpe?g|webp|avif|gif|svg|woff2?|ttf|css|js))|url\(['"]?(\/[^'")#?]+\.(?:png|jpe?g|webp|avif|gif|svg|woff2?|ttf))/g)) {
    const ref = m[1] ?? m[2];
    if (!fs.existsSync(path.join(dist, ref))) missing.set(ref, path.relative(dist, f));
  }
}
if (missing.size) {
  for (const [ref, from] of missing) console.log(`✗ ${ref}  (referenced in ${from})`);
  process.exit(1);
}
console.log(`✓ all local assets referenced by ${files.length} built files exist`);
