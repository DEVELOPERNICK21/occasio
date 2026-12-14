#!/usr/bin/env node
/**
 * The out-of-focus photographs behind the invitation pages, blurred and dimmed once here instead of
 * by the phone on every frame of the scroll. A CSS `filter: blur()` on a full-screen layer is redone
 * for each frame while the page moves, which is what made the pages heavy on a phone; a small picture
 * that is already soft costs nothing to draw.
 *
 * Each entry says how the page shows the picture, so the blur matches what the stylesheet used to do:
 * `blur` is the old CSS blur in screen pixels and `shownWidth` how wide the picture is drawn on a
 * 375-pixel phone, which gives the blur to use at the small size.
 *
 * Run after changing one of the source photographs:
 *   node scripts/art/soft-backdrops.mjs
 */
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const sharp = createRequire(join(root, 'docs-site', 'package.json'))('sharp');
const folder = join(root, 'docs-site', 'public', 'invitation');

const SOFT = [
  // Baraat: the road behind the whole page (`.backdrop`, cover, scaled 1.12).
  { source: 'baraat-road', width: 270, blur: 18, shownWidth: 511, brightness: 0.55, saturation: 1.1 },
  // Garden: the canopy over the garden (`.sky::before`, 280% of the stage).
  { source: 'garden-fountain', width: 440, blur: 12, shownWidth: 1260, brightness: 0.72, saturation: 1.1 },
  // Palace: the wall of the room you walk through (`.wall`, 300% of the screen's height).
  { source: 'palace-gate', width: 450, blur: 9, shownWidth: 1315, brightness: 1, saturation: 1.1 },
  // Temple bells: the aisle beside the stage (`.aisleSides`, cover).
  { source: 'mandir-aisle', width: 288, blur: 28, shownWidth: 511, brightness: 0.55, saturation: 1 },
];

for (const item of SOFT) {
  const sigma = Math.max(0.3, item.blur / (item.shownWidth / item.width));
  const out = join(folder, `${item.source}-soft.webp`);
  const info = await sharp(join(folder, `${item.source}.webp`))
    .resize({ width: item.width })
    .blur(sigma)
    .modulate({ brightness: item.brightness, saturation: item.saturation })
    .webp({ quality: 70, effort: 6 })
    .toFile(out);
  console.log(`${item.source}-soft.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB  (blur ${sigma.toFixed(1)})`);
}
