#!/usr/bin/env node

/**
 * Logo Lockup Generator
 *
 * Bakes the russ.cloud wordmark — "russ" in Poppins ExtraBold, ".cloud" in
 * Poppins Light, plus the block-cursor geometry — into SVG outline path data so
 * the header logo ships as pure vector artwork without loading Poppins as a
 * webfont. Also refreshes the mark-only public/favicon.svg from the canonical
 * mark artwork in public/images/logo.svg.
 *
 * Outputs (generated, never hand-edited):
 *   - src/data/logo-lockup.json  consumed by src/components/layout/Logo.astro
 *   - public/assets/icons/     SVG and PNG sets for each theme
 *   - public/                  browser and mobile fallback icons
 *   - public/favicon.svg         the mark alone, preamble stripped
 *
 * The Poppins TTFs (SIL OFL) are fetched once from the google/fonts repo and
 * cached in node_modules/.cache/logo-poppins/. Re-run if the mark or wordmark
 * design changes: pnpm run generate-logo
 */

import sharp from 'sharp'
import opentype from 'opentype.js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(__filename), '..');

const CACHE_DIR = path.join(PROJECT_ROOT, 'node_modules/.cache/logo-poppins');
const OUTPUT_JSON = path.join(PROJECT_ROOT, 'src/data/logo-lockup.json');
const MARK_SVG = path.join(PROJECT_ROOT, 'public/images/logo.svg');
const FAVICON_SVG = path.join(PROJECT_ROOT, 'public/favicon.svg');

const FONT_BASE_URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins';
const FONT_HEAVY = 'Poppins-ExtraBold.ttf'; // "russ"
const FONT_LIGHT = 'Poppins-Light.ttf';     // ".cloud"

// Geometry from the reference mock (russcloud-logo-final.html), 100 units = 1em.
const EM = 100;
const MARK_BOX = 105;     // 1.05em square for the monitor mark
const GAP = 42;           // 0.42em between mark and wordmark
const TRACKING = -3;      // -0.03em letter-spacing, applied after every glyph
const CURSOR_WIDTH = 20;  // 0.2em (widened from the mock's 0.16em)
const CURSOR_HEIGHT = 90; // 0.9em, bottom flush with the visual bottom of the "d"
const CURSOR_GAP = 10;    // 0.1em margin between the final "d" and the cursor (mock had 0.04em)
const CURSOR_DROP = 4;    // 0.04em of undershoot below the "d" so the caret reads anchored, not floating
const CURSOR_RADIUS = 2;  // ~1px at the mock's 52px reference size
const MARK_HEIGHT_PX = 28; // base lockup height before the masthead enlarges its mark

const DARK_MARK_SVG = path.join(PROJECT_ROOT, 'public/images/logo-dark.svg')

// Both source files are trusted, repository-owned artwork with distinct IDs.
function markContents(svg) {
  const start = svg.indexOf('<svg')
  const end = svg.lastIndexOf('</svg>')
  if (start < 0 || end < start || !svg.includes('viewBox="0 0 512 512"')) {
    throw new Error('Expected a 512 × 512 SVG logo')
  }
  return svg.slice(svg.indexOf('>', start) + 1, end).trim()
}

const round = (value, places = 2) => {
  const f = 10 ** places;
  return Math.round(value * f) / f;
};

async function ensureFont(filename) {
  const cached = path.join(CACHE_DIR, filename);
  try {
    return await fs.readFile(cached);
  } catch {
    // Not cached yet - fall through to download
  }

  const url = `${FONT_BASE_URL}/${filename}`;
  console.log(`Downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download ${filename}: HTTP ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.writeFile(cached, buffer);
  return buffer;
}

async function loadFont(filename) {
  const buffer = await ensureFont(filename);
  return opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
}

/**
 * Lay out one wordmark segment glyph by glyph, mirroring CSS text layout:
 * advance + kerning within the segment, with letter-spacing (TRACKING) applied
 * after every glyph including the last - exactly what the browser does to a
 * span, which is why the cursor gap nets CURSOR_GAP + TRACKING after the "d".
 * Returns one SVG path "d" string per glyph plus the pen position after the
 * segment.
 */
function layoutSegment(font, text, startX, baselineY) {
  const scale = EM / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  const paths = [];
  const bboxes = [];
  let x = startX;

  glyphs.forEach((glyph, i) => {
    const glyphPath = glyph.getPath(x, baselineY, EM);
    paths.push(glyphPath.toPathData(1));
    bboxes.push(glyphPath.getBoundingBox());
    x += glyph.advanceWidth * scale;
    if (i < glyphs.length - 1) {
      x += font.getKerningValue(glyph, glyphs[i + 1]) * scale;
    }
    x += TRACKING;
  });

  return { paths, bboxes, endX: x };
}

// ICO directory entries point at the same PNG payloads as the standalone files.
function faviconBundle(images) {
  const sizes = [16, 32, 48]
  const directory = Buffer.alloc(6 + sizes.length * 16)
  directory.writeUInt16LE(1, 2)
  directory.writeUInt16LE(sizes.length, 4)
  let offset = directory.length
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + index * 16
    directory[entry] = directory[entry + 1] = size
    directory.writeUInt16LE(1, entry + 4)
    directory.writeUInt16LE(32, entry + 6)
    directory.writeUInt32LE(images.get(size).length, entry + 8)
    directory.writeUInt32LE(offset, entry + 12)
    offset += images.get(size).length
  }
  return Buffer.concat([directory, ...sizes.map(size => images.get(size))])
}

async function exportIcons(theme, svg) {
  const root = path.join(PROJECT_ROOT, 'public')
  const dir = path.join(root, 'assets', 'icons', theme)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, 'icon.svg'), svg)
  const sizes = [16, 24, 32, 48, 57, 60, 64, 72, 76, 96, 114, 120, 128, 144, 150, 152, 167, 180, 192, 256, 270, 384, 512, 1024]
  const images = new Map()
  const source = sharp(Buffer.from(svg), { density: 288 })
  for (const size of sizes) {
    const png = await source.clone().resize(size).png().toBuffer()
    images.set(size, png)
    await fs.writeFile(path.join(dir, `icon-${size}x${size}.png`), png)
  }

  if (theme !== 'light') return
  const write = (name, data) => fs.writeFile(path.join(root, name), data)
  await write('favicon.ico', faviconBundle(images))
  for (const size of [16, 32]) await write(`favicon-${size}x${size}.png`, images.get(size))
  for (const size of [192, 512]) await write(`android-chrome-${size}x${size}.png`, images.get(size))
  await write('mstile-150x150.png', images.get(270))
  for (const size of [57, 60, 72, 76, 114, 120, 144, 152, 180]) {
    const png = await sharp(images.get(size)).flatten({ background: '#fff' }).png().toBuffer()
    for (const suffix of ['', '-precomposed']) {
      await write(`apple-touch-icon-${size}x${size}${suffix}.png`, png)
      if (size === 180) await write(`apple-touch-icon${suffix}.png`, png)
    }
  }
}

async function main() {
  const [heavy, light] = await Promise.all([loadFont(FONT_HEAVY), loadFont(FONT_LIGHT)]);

  // Baseline: the 1em text line box (line-height: 1 in the mock) vertically
  // centred against the MARK_BOX square, with the font's hhea content area
  // centred in the line box - the same placement browsers use.
  const scale = EM / heavy.unitsPerEm;
  const ascender = heavy.tables.hhea.ascender * scale;
  const descender = heavy.tables.hhea.descender * scale; // negative
  const contentHeight = ascender - descender;
  const baselineY = round((MARK_BOX - EM) / 2 + (EM - contentHeight) / 2 + ascender, 2);
  console.log(`Metrics: ascender ${ascender}, descender ${descender}, baseline y ${baselineY}`);

  const russ = layoutSegment(heavy, 'russ', MARK_BOX + GAP, baselineY);
  const dotCloud = layoutSegment(light, '.cloud', round(russ.endX, 2), baselineY);

  // Round letterforms overshoot the mathematical baseline (the "d" bowl in
  // Poppins Light bottoms out ~0.9 units below it); a crisp rect stopping at
  // the baseline reads as floating, so take the measured bottom of the final
  // "d" and sink the caret CURSOR_DROP below it for a visually anchored edge.
  const dBottom = dotCloud.bboxes[dotCloud.bboxes.length - 1].y2;
  const caret = {
    x: round(dotCloud.endX + CURSOR_GAP, 2),
    y: round(dBottom + CURSOR_DROP - CURSOR_HEIGHT, 2),
    width: CURSOR_WIDTH,
    height: CURSOR_HEIGHT,
    rx: CURSOR_RADIUS
  };

  const width = round(caret.x + CURSOR_WIDTH, 2);
  const minY = Math.min(0, caret.y);
  const height = round(MARK_BOX - minY, 2);
  const pxPerUnit = MARK_HEIGHT_PX / MARK_BOX;

  const markSource = await fs.readFile(MARK_SVG, 'utf8')
  const darkSource = await fs.readFile(DARK_MARK_SVG, 'utf8')

  const lockup = {
    generatedBy: 'scripts/generate-logo.js',
    viewBox: `0 ${minY} ${width} ${height}`,
    width: round(width * pxPerUnit, 2),
    height: round(height * pxPerUnit, 2),
    mark: {
      transform: `scale(${MARK_BOX / 512})`,
      light: markContents(markSource),
      dark: markContents(darkSource)
    },
    wordmark: {
      russ: russ.paths.join(' '),
      dot: dotCloud.paths[0],
      cloud: dotCloud.paths.slice(1).join(' ')
    },
    caret
  };

  await fs.writeFile(OUTPUT_JSON, `${JSON.stringify(lockup, null, 2)}\n`);
  console.log(`Wrote ${path.relative(PROJECT_ROOT, OUTPUT_JSON)} (${width}x${height} units, renders ${lockup.width}x${lockup.height}px)`);

  await exportIcons('light', markSource)
  await exportIcons('dark', darkSource)
  await fs.writeFile(FAVICON_SVG, markSource.slice(markSource.indexOf('<svg')))
  console.log(`Wrote ${path.relative(PROJECT_ROOT, FAVICON_SVG)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
