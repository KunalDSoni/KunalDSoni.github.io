#!/usr/bin/env node
/* Make web copies of a photo: node scripts/photo-sizes.cjs <photo> [width ...]
   Each width writes <name>-<width>.webp beside the photo; no width writes a full-size <name>.webp.
   Needs sharp, installed outside this repo:
     npm install --prefix ~/.photo-tools sharp@0.34.5
     NODE_PATH=~/.photo-tools/node_modules node scripts/photo-sizes.cjs assets/life/photo.jpg 400 700 */
const path = require('path');
const sharp = require('sharp');

async function main([source, ...widths]) {
  if (!source) throw new Error('usage: photo-sizes.cjs <photo> [width ...]');
  const { dir, name } = path.parse(source);
  for (const width of widths.length ? widths.map(Number) : [null]) {
    const out = path.join(dir, width ? `${name}-${width}.webp` : `${name}.webp`);
    if (path.resolve(out) === path.resolve(source)) throw new Error(`${source} is already WebP; give a width`);
    let photo = sharp(source).rotate(); // upright; metadata is dropped, colours become sRGB
    if (width) photo = photo.resize({ width, withoutEnlargement: true });
    const info = await photo.webp({ quality: 80, effort: 6 }).toFile(out);
    console.log(`${out} ${info.width}x${info.height} ${Math.round(info.size / 1024)}K`);
  }
}

main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
