import { INK_HEART, WEEKDAYS } from './art';
import { type MonthGrid } from './calendar';
import { PETALS, T, between, cubicBezier, ease, easeInOut, easeOut, keyframes, progress, rideLift, rideOffset, type PetalKind } from './timeline';

/**
 * The Save the date card drawn on a canvas, frame by frame, for the video a guest or the host can
 * save (SaveVideo.tsx). It is the page's own layout (savedate.module.css) worked out for a 1080 by
 * 1920 picture, with the page's timings (timeline.ts) and its pictures and fonts, so the video plays
 * as the card does. Nothing here touches the page.
 */

export const VIDEO_W = 1080;
export const VIDEO_H = 1920;
/** One unit, an 800th of the card's height, as in the styles. */
const U = VIDEO_H / 800;
/** One of the page's pixels on a typical phone, for the few sizes the styles give in pixels. */
const PX = VIDEO_H / 812;

export type VideoFonts = {
  /** CSS font-family lists, read from the page so the video uses the very same faces. */
  script: string;
  display: string;
  body: string;
  /** Line heights of the small lines, in units. */
  weekdayLine: number;
  yearLine: number;
  whenLine: number;
};

export type VideoArt = {
  frame?: CanvasImageSource;
  rose?: CanvasImageSource;
  couple?: HTMLImageElement;
  petals: Partial<Record<PetalKind, HTMLImageElement>>;
};

export type VideoCard = {
  banner: string;
  heading: string;
  grid: MonthGrid;
  /** The days the heart visits, ending on the day (calendar.ts heartPath). */
  path: number[];
  names: string;
  when: string;
};

/**
 * The kinds of video a browser may be able to make, best first: MP4 (what WhatsApp and a phone's
 * gallery take; Safari and recent Chrome make it), then WebM.
 */
const TYPES = [
  'video/mp4;codecs=avc1.640028',
  'video/mp4;codecs=avc1.4d0028',
  'video/mp4;codecs=avc1',
  'video/mp4',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
] as const;

/** The best kind of video this browser can record, or null if it cannot record one. */
export function videoType(isSupported: (type: string) => boolean): string | null {
  return TYPES.find((type) => isSupported(type)) ?? null;
}

/** A file name from the names on the card, with nothing a phone or computer would refuse. */
export function videoFileName(title: string, type: string): string {
  const names = title.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim();
  return `Save the date${names ? ` - ${names}` : ''}.${type.startsWith('video/mp4') ? 'mp4' : 'webm'}`;
}

/** Rising into place, as `sdRise`: from 12px lower and transparent. */
function rise(t: number, start: number, duration: number): { alpha: number; dy: number } {
  const p = ease(progress(t, start, duration));
  return { alpha: p, dy: (1 - p) * 12 * PX };
}

/** Text with extra space between the letters, centred on `x`. */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number): void {
  const widths = Array.from(text).map((letter) => ctx.measureText(letter).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, widths.length - 1);
  let at = x - total / 2;
  const align = ctx.textAlign;
  ctx.textAlign = 'left';
  Array.from(text).forEach((letter, i) => {
    ctx.fillText(letter, at, y);
    at += widths[i]! + spacing;
  });
  ctx.textAlign = align;
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPetals(ctx: CanvasRenderingContext2D, t: number, art: VideoArt): void {
  for (const petal of PETALS) {
    const picture = art.petals[petal.kind];
    if (!picture) continue;
    const q = ((((t - petal.delay) % petal.duration) + petal.duration) % petal.duration) / petal.duration;
    const size = petal.size * U;
    // Fitted into a square, as the page's `background-size: contain` does.
    const fit = Math.min(size / picture.naturalWidth, size / picture.naturalHeight);
    const w = picture.naturalWidth * fit;
    const h = picture.naturalHeight * fit;
    const x = (petal.left / 100) * VIDEO_W + between([[0, 0], [0.5, 1], [1, 0]], q) * petal.sway * U;
    const y = -0.06 * VIDEO_H + between([[0, 0], [0.5, 0.56], [1, 1.12]], q) * VIDEO_H;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate((q * petal.spin * Math.PI) / 180);
    ctx.drawImage(picture, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
}

/** "Save the Date" on its ribbon, written in from left to right. */
function drawBanner(ctx: CanvasRenderingContext2D, t: number, text: string, fonts: VideoFonts): void {
  const p = ease(progress(t, T.banner.start, T.banner.duration));
  if (p <= 0) return;
  const size = 40 * U;
  ctx.font = `${size}px ${fonts.script}`;
  const boxW = ctx.measureText(text).width + 2 * 26 * U;
  const boxH = size * 1.2;
  const x = (VIDEO_W - boxW) / 2;
  const y = 0.06 * VIDEO_H;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 4, y - 4, (boxW + 8) * p, boxH + 8);
  ctx.clip();
  roundedRect(ctx, x, y, boxW, boxH, 8 * U);
  ctx.fillStyle = '#fff7ef';
  ctx.fill();
  ctx.lineWidth = PX;
  ctx.strokeStyle = '#d9a58e';
  ctx.stroke();
  ctx.fillStyle = '#7a2a35';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIDEO_W / 2, y + boxH / 2);
  ctx.restore();
}

/** The heading set along the arch (the page's SVG path, M 4 116 Q 200 -6 396 116 in a 400 by 120 box), letter by letter. */
function drawHeading(ctx: CanvasRenderingContext2D, t: number, text: string, fonts: VideoFonts): void {
  const width = 0.98 * VIDEO_W;
  const k = width / 400;
  const left = (VIDEO_W - width) / 2;
  const top = 0.125 * VIDEO_H;
  const along: Array<{ x: number; y: number; at: number }> = [];
  let length = 0;
  let last = { x: 4, y: 116 };
  for (let i = 0; i <= 400; i += 1) {
    const s = i / 400;
    const x = (1 - s) ** 2 * 4 + 2 * (1 - s) * s * 200 + s * s * 396;
    const y = (1 - s) ** 2 * 116 + 2 * (1 - s) * s * -6 + s * s * 116;
    length += Math.hypot(x - last.x, y - last.y);
    along.push({ x, y, at: length });
    last = { x, y };
  }
  const pointAt = (distance: number) => {
    let i = along.findIndex((point) => point.at >= distance);
    if (i <= 0) i = 1;
    const a = along[i - 1]!;
    const b = along[i]!;
    return { x: b.x, y: b.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
  };

  ctx.save();
  ctx.font = `700 ${26 * k}px ${fonts.display}`;
  ctx.fillStyle = '#2c4a2e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const spacing = 0.3;
  const letters = Array.from(text);
  const widths = letters.map((letter) => ctx.measureText(letter).width / k + spacing);
  const total = widths.reduce((sum, w) => sum + w, 0);
  let at = length / 2 - total / 2;
  letters.forEach((letter, i) => {
    const w = widths[i]!;
    const middle = at + (w - spacing) / 2;
    at += w;
    const shown = ease(progress(t, T.heading.start + i * T.heading.perLetter, T.heading.duration));
    if (shown <= 0 || middle < 0 || middle > length) return;
    const point = pointAt(middle);
    ctx.save();
    ctx.globalAlpha = shown;
    ctx.translate(left + point.x * k, top + point.y * k);
    ctx.rotate(point.angle);
    ctx.fillText(letter, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

function drawMonth(ctx: CanvasRenderingContext2D, t: number, grid: MonthGrid, fonts: VideoFonts): void {
  const top = 0.225 * VIDEO_H;
  const nameSize = 76 * U;
  const nameBox = 0.95 * nameSize;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const name = rise(t, T.month.start, T.month.duration);
  ctx.globalAlpha = name.alpha;
  ctx.font = `${nameSize}px ${fonts.script}`;
  ctx.fillStyle = '#1f2a20';
  ctx.fillText(grid.monthName, VIDEO_W / 2, top + nameBox / 2 + name.dy);
  const year = rise(t, T.year.start, T.year.duration);
  ctx.globalAlpha = year.alpha;
  const yearSize = 15 * U;
  ctx.font = `700 ${yearSize}px ${fonts.body}`;
  ctx.fillStyle = '#2c3a2b';
  spaced(ctx, String(grid.year), VIDEO_W / 2, top + nameBox + 2 * U + (fonts.yearLine * U) / 2 + year.dy, 0.14 * yearSize);
  ctx.restore();
}

type Calendar = { cell: (day: number) => { x: number; y: number }; dy: number; alpha: number };

/** The month on its watercolour patch; returns where each day is, for the heart. */
function drawCalendar(ctx: CanvasRenderingContext2D, t: number, card: VideoCard, art: VideoArt, fonts: VideoFonts, landed: boolean): Calendar {
  const { grid } = card;
  const width = 0.84 * VIDEO_W;
  const x = (VIDEO_W - width) / 2;
  const y = 0.34 * VIDEO_H;
  const padTop = 16 * U;
  const padSide = 12 * U;
  const padBottom = 18 * U;
  const weekLine = fonts.weekdayLine * U;
  const rowH = 33 * U;
  const height = padTop + weekLine + 6 * U + grid.weeks.length * rowH + padBottom;
  const gridTop = y + padTop + weekLine + 6 * U;
  const colW = (width - 2 * padSide) / 7;
  const at = (row: number, col: number) => ({ x: x + padSide + (col + 0.5) * colW, y: gridTop + (row + 0.5) * rowH });
  const cell = (day: number) => {
    for (let row = 0; row < grid.weeks.length; row += 1) {
      const col = grid.weeks[row]!.indexOf(day);
      if (col >= 0) return at(row, col);
    }
    return at(0, 0);
  };

  const shown = rise(t, T.calendar.start, T.calendar.duration);
  ctx.save();
  ctx.globalAlpha = shown.alpha;
  ctx.translate(0, shown.dy);
  if (art.rose) {
    ctx.drawImage(art.rose, x - 0.09 * width, y - 0.08 * height, width * 1.18, height * 1.16);
  } else {
    const wash = ctx.createRadialGradient(VIDEO_W / 2, y + height / 2, 0, VIDEO_W / 2, y + height / 2, width * 0.62);
    wash.addColorStop(0, 'rgba(140, 208, 186, 0.8)');
    wash.addColorStop(0.84, 'rgba(140, 208, 186, 0.5)');
    wash.addColorStop(1, 'rgba(140, 208, 186, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(x - 0.09 * width, y - 0.08 * height, width * 1.18, height * 1.16);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${15 * U}px ${fonts.body}`;
  ctx.fillStyle = '#1f2a20';
  WEEKDAYS.forEach((letter, col) => ctx.fillText(letter, x + padSide + (col + 0.5) * colW, y + padTop + weekLine / 2));
  grid.weeks.forEach((week, row) => {
    const alpha = ease(progress(t, T.days.start + row * T.days.perRow, T.days.duration));
    week.forEach((day, col) => {
      if (day === null || alpha <= 0) return;
      const target = landed && day === grid.day;
      ctx.globalAlpha = shown.alpha * alpha;
      ctx.font = `${target ? 700 : 400} ${17 * U}px ${fonts.display}`;
      ctx.fillStyle = target ? '#b3243a' : '#26322a';
      const point = at(row, col);
      ctx.fillText(String(day), point.x, point.y);
    });
  });
  ctx.restore();
  return { cell, dy: shown.dy, alpha: shown.alpha };
}

const heartMove = cubicBezier(0.45, 0.05, 0.3, 1);
const heartLand = cubicBezier(0.2, 1.4, 0.4, 1);
const heartShape = typeof Path2D === 'undefined' ? null : new Path2D(INK_HEART);

/** The heart hopping from date to date and settling on the day, drawn in as it lands each time. */
function drawHeart(ctx: CanvasRenderingContext2D, t: number, card: VideoCard, calendar: Calendar): void {
  if (!heartShape || t < T.heart.start) return;
  const last = card.path.length - 1;
  const step = Math.min(last, Math.floor((t - T.heart.start) / T.heart.hop));
  const since = t - (T.heart.start + step * T.heart.hop);
  const landed = step === last;
  const here = calendar.cell(card.path[step]!);
  const before = step > 0 ? calendar.cell(card.path[step - 1]!) : here;
  const moved = heartMove(Math.min(1, since / T.heart.move));
  const x = before.x + (here.x - before.x) * moved;
  let y = before.y + (here.y - before.y) * moved + calendar.dy;

  let scale = 1;
  if (landed) {
    const p = since / T.heart.land;
    if (p < 1) scale = keyframes([[0, 0.7], [0.6, 1.22], [1, 1.08]], p, heartLand);
    const beat = since - T.heart.beatAfter;
    if (beat > 0) scale *= keyframes([[0, 1], [0.14, 1.08], [0.28, 1], [0.42, 1.06], [1, 1]], (beat % T.heart.beat) / T.heart.beat, easeInOut);
  } else {
    const p = since / T.heart.move;
    if (p < 1) {
      scale = keyframes([[0, 0.85], [0.45, 1.04], [1, 1]], p, easeOut);
      y += keyframes([[0, 0], [0.45, -9 * U], [1, 0]], p, easeOut);
    }
  }
  const drawn = easeOut(Math.min(1, since / (landed ? T.heart.landDraw : T.heart.draw)));
  const k = Math.min((46 * U) / 48, (42 * U) / 44) * scale;

  ctx.save();
  ctx.globalAlpha = calendar.alpha;
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.translate(-24, -22);
  if (landed) {
    ctx.shadowColor = 'rgba(224, 90, 107, 0.45)';
    ctx.shadowBlur = 6 * PX;
  }
  ctx.strokeStyle = '#c0293f';
  ctx.lineWidth = landed ? 3 : 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash([170, 170]);
  ctx.lineDashOffset = 170 * (1 - drawn);
  ctx.stroke(heartShape);
  ctx.restore();
}

/** Lines of the names, two balanced lines when one would not fit. */
function nameLines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  if (ctx.measureText(text).width <= width) return [text];
  const words = text.split(' ');
  let best = [text];
  let bestGap = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const gap = Math.abs(ctx.measureText(a).width - ctx.measureText(b).width);
    if (gap < bestGap) {
      best = [a, b];
      bestGap = gap;
    }
  }
  return best;
}

function drawNames(ctx: CanvasRenderingContext2D, t: number, card: VideoCard, fonts: VideoFonts): void {
  const shown = rise(t, T.names.start, T.names.duration);
  if (shown.alpha <= 0) return;
  const top = 0.615 * VIDEO_H + shown.dy;
  const size = 44 * U;
  const lineH = 1.1 * size;
  ctx.save();
  ctx.globalAlpha = shown.alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${size}px ${fonts.script}`;
  ctx.fillStyle = '#74202c';
  const lines = nameLines(ctx, card.names, 0.92 * VIDEO_W);
  lines.forEach((line, i) => ctx.fillText(line, VIDEO_W / 2, top + lineH * (i + 0.5)));
  const whenSize = 12.5 * U;
  ctx.font = `${whenSize}px ${fonts.body}`;
  ctx.fillStyle = '#4a3a33';
  spaced(ctx, card.when.toUpperCase(), VIDEO_W / 2, top + lines.length * lineH + 6 * U + (fonts.whenLine * U) / 2, 0.2 * whenSize);
  ctx.restore();
}

/** The two of them riding in on the scooter, at the bottom right where the page has its buttons. */
function drawRide(ctx: CanvasRenderingContext2D, t: number, art: VideoArt): void {
  const picture = art.couple;
  if (!picture || !picture.naturalWidth) return;
  const width = 500;
  const height = (width * picture.naturalHeight) / picture.naturalWidth;
  const x = VIDEO_W - width - 24 + rideOffset(t) * width;
  if (x >= VIDEO_W) return;
  const y = VIDEO_H - 64 - height - rideLift(t) * PX;
  ctx.save();
  ctx.shadowColor = 'rgba(80, 30, 20, 0.22)';
  ctx.shadowOffsetY = 8 * PX;
  ctx.shadowBlur = 10 * PX;
  ctx.drawImage(picture, x, y, width, height);
  ctx.restore();
}

/** The whole card at `t` seconds after it appears. */
export function drawCard(ctx: CanvasRenderingContext2D, t: number, card: VideoCard, art: VideoArt, fonts: VideoFonts): void {
  const paper = ctx.createLinearGradient(0, 0, 0, VIDEO_H);
  paper.addColorStop(0, '#fdf1e7');
  paper.addColorStop(1, '#f8e2d2');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);
  if (art.frame) ctx.drawImage(art.frame, 0, 0, VIDEO_W, VIDEO_H);
  drawPetals(ctx, t, art);
  drawBanner(ctx, t, card.banner, fonts);
  drawHeading(ctx, t, card.heading, fonts);
  drawMonth(ctx, t, card.grid, fonts);
  const landed = t >= T.heart.start + (card.path.length - 1) * T.heart.hop;
  const calendar = drawCalendar(ctx, t, card, art, fonts, landed);
  drawHeart(ctx, t, card, calendar);
  drawNames(ctx, t, card, fonts);
  drawRide(ctx, t, art);
}
