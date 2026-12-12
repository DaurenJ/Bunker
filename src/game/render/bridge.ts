// Мост на остров (с юга): каменные опоры в воде, асфальтовый настил, перила.
// После взрыва средний пролёт обрушен: рваные края, арматура, обломки тонут, по воде круги.
import { BRIDGE_GAP0, BRIDGE_GAP1, BRIDGE_HW, BRIDGE_X, BRIDGE_Y0, BRIDGE_Y1 } from "../sim/shared";
import type { Sim } from "../world";
import { asset, keepDecoded, type Pic } from "../asset";

// Картинки моста: настил (плитка по длине) и атлас частей (обломанные края, опора, обломки).
const PARTS = {"endBottom": [0, 0, 304, 222, 24], "endTop": [308, 0, 298, 185, 22], "pillar": [610, 0, 240, 370], "debris0": [854, 0, 140, 134], "debris1": [998, 0, 130, 104], "debris2": [1132, 0, 151, 106], "debris3": [1287, 0, 109, 107], "debris4": [1400, 0, 137, 84]} as const;
const DECK_W = 266;
const DECK_H = 636;
/** Отступ перил от края плитки настила, px. */
const DECK_PAD = 6;
/** Перила по краям моста — на ±RAIL от оси; мировых единиц на пиксель картинки. */
const RAIL = BRIDGE_HW + 8;
const K = (RAIL * 2) / 254;
const pics: { deck?: Pic; parts?: Pic } = {};
let started = false;
export function loadBridgeArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of ["deck", "parts"] as const) {
    const im = new Image();
    im.onload = () => keepDecoded(im, (src) => (pics[n] = src));
    im.src = asset(`sprites/bridge/bridge-${n}.webp`);
  }
}

// Ящик салюта и будильник (story/fire2, story/clock2): по два кадра рядом — обычный и «звенит».
const fx: { fire?: Pic; clock?: Pic } = {};
let fxStarted = false;
function loadFx() {
  if (fxStarted || typeof Image === "undefined") return;
  fxStarted = true;
  for (const n of ["fire", "clock"] as const) {
    const im = new Image();
    im.onload = () => keepDecoded(im, (src) => (fx[n] = src));
    im.src = asset(`sprites/story/${n}2.webp`);
  }
}
function fireworksReady(): boolean {
  loadFx();
  return !!fx.fire && !!fx.clock;
}
function frameOf(ctx: CanvasRenderingContext2D, im: Pic, frame: number, x: number, bottom: number, w: number) {
  const iw = (im as HTMLImageElement).width / 2;
  const ih = (im as HTMLImageElement).height;
  const h = (ih / iw) * w;
  ctx.drawImage(im as CanvasImageSource, frame * iw, 0, iw, ih, x - w / 2, bottom - h, w, h);
}
function drawFireworks(ctx: CanvasRenderingContext2D, x: number, bottom: number, lit: boolean) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(x + 3, bottom - 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  frameOf(ctx, fx.fire!, lit ? 1 : 0, x, bottom, 52);
}
function drawClock(ctx: CanvasRenderingContext2D, x: number, bottom: number, ring: boolean) {
  frameOf(ctx, fx.clock!, ring ? 1 : 0, x, bottom, 36);
}

function part(ctx: CanvasRenderingContext2D, im: Pic, name: keyof typeof PARTS, x: number, y: number, scale = 1) {
  const [sx, sy, sw, sh] = PARTS[name];
  ctx.drawImage(im as CanvasImageSource, sx, sy, sw, sh, x, y, sw * K * scale, sh * K * scale);
}

/** Настил из плитки от y0 до y1 (плитки привязаны к началу моста, чтобы не «ехали»). */
function deckArt(ctx: CanvasRenderingContext2D, im: Pic, y0: number, y1: number) {
  const tileH = DECK_H * K;
  const x = BRIDGE_X - RAIL - DECK_PAD * K;
  const w = DECK_W * K;
  const base = BRIDGE_Y0 - 150;
  // Тень на воде.
  ctx.fillStyle = "rgba(8, 28, 44, 0.35)";
  ctx.fillRect(x + 14, y0 + 10, w, y1 - y0);
  let y = y0;
  for (let guard = 0; y < y1 - 0.5 && guard < 40; guard++) {
    let into = (((y - base) % tileH) + tileH) % tileH;
    if (tileH - into < 0.5) into = 0;
    const take = Math.min(tileH - into, y1 - y);
    ctx.drawImage(im as CanvasImageSource, 0, into / K, DECK_W, take / K, x, y, w, take + 0.6);
    y += take;
  }
}

/** Обломанный край: bottom — настил обломан снизу (со стороны острова), иначе сверху. */
function brokenEnd(ctx: CanvasRenderingContext2D, im: Pic, y: number, bottom: boolean): number {
  const name = bottom ? "endBottom" : "endTop";
  const [, , , sh, pad] = PARTS[name];
  const h = sh * K;
  const x = BRIDGE_X - RAIL - pad * K;
  const top = bottom ? y + 22 - h : y - 22;
  part(ctx, im, name, x, top);
  // Где настил из плитки переходит в эту картинку.
  return bottom ? top + h * 0.42 : top + h * 0.58;
}


const OUT = "#1d1a17";

function hash(i: number) {
  const n = Math.sin(i * 91.17 + 7.3) * 43758.5453;
  return n - Math.floor(n);
}

/** Рваный край настила: зубцы поперёк моста. dir = +1 — обломан снизу, -1 — сверху. */
function jagged(ctx: CanvasRenderingContext2D, y: number, dir: number, seed: number) {
  const n = 7;
  for (let i = n; i >= 0; i--) {
    const x = BRIDGE_X - BRIDGE_HW + (i / n) * BRIDGE_HW * 2;
    ctx.lineTo(x, y + dir * (hash(seed + i) * 26 - 4));
  }
}

/** Отрезок настила от y0 до y1; ends: обломан ли сверху/снизу. */
function deck(ctx: CanvasRenderingContext2D, y0: number, y1: number, brokeTop: boolean, brokeBottom: boolean) {
  const l = BRIDGE_X - BRIDGE_HW;
  const r = BRIDGE_X + BRIDGE_HW;
  const shape = () => {
    ctx.beginPath();
    if (brokeTop) {
      ctx.moveTo(l, y0);
      for (let i = 0; i <= 7; i++) ctx.lineTo(l + (i / 7) * BRIDGE_HW * 2, y0 - (hash(31 + i) * 26 - 4));
    } else {
      ctx.moveTo(l, y0);
      ctx.lineTo(r, y0);
    }
    if (brokeBottom) {
      ctx.lineTo(r, y1);
      jagged(ctx, y1, 1, 57);
    } else {
      ctx.lineTo(r, y1);
      ctx.lineTo(l, y1);
    }
    ctx.closePath();
  };
  // Тень на воде.
  ctx.save();
  ctx.translate(16, 10);
  shape();
  ctx.fillStyle = "rgba(8, 28, 44, 0.35)";
  ctx.fill();
  ctx.restore();
  // Борт настила (толщина) и сам настил.
  ctx.save();
  ctx.translate(0, 9);
  shape();
  ctx.fillStyle = "#5e5953";
  ctx.fill();
  ctx.restore();
  shape();
  ctx.fillStyle = "#4b4a4c";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUT;
  ctx.stroke();
  ctx.save();
  shape();
  ctx.clip();
  // Бордюры, разметка и трещины.
  ctx.fillStyle = "#8b857c";
  ctx.fillRect(l, y0 - 40, 10, y1 - y0 + 80);
  ctx.fillRect(r - 10, y0 - 40, 10, y1 - y0 + 80);
  ctx.fillStyle = "rgba(230, 196, 92, 0.85)";
  for (let y = Math.ceil((y0 - 40) / 70) * 70; y < y1 + 40; y += 70) ctx.fillRect(BRIDGE_X - 3, y, 6, 34);
  ctx.strokeStyle = "rgba(25, 24, 26, 0.45)";
  ctx.lineWidth = 1.6;
  for (let y = Math.ceil(y0 / 150) * 150; y < y1; y += 150) {
    const sx = BRIDGE_X - BRIDGE_HW * 0.6 + hash(y) * BRIDGE_HW;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + 12, y + 18);
    ctx.lineTo(sx + 4, y + 34);
    ctx.stroke();
  }
  ctx.restore();
  // Перила: столбики и поручень по обе стороны.
  for (const side of [-1, 1]) {
    const x = BRIDGE_X + side * (BRIDGE_HW - 4);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y0 + (brokeTop ? 14 : 0));
    ctx.lineTo(x, y1 - (brokeBottom ? 14 : 0));
    ctx.stroke();
    ctx.strokeStyle = "#a59a8a";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let y = Math.ceil(y0 / 42) * 42; y < y1 - 6; y += 42) {
      ctx.fillStyle = OUT;
      ctx.fillRect(x - 4, y - 9, 8, 13);
      ctx.fillStyle = "#c2b6a3";
      ctx.fillRect(x - 2.5, y - 8, 5, 10);
    }
  }
  // Торчащая арматура на обломанных краях.
  ctx.strokeStyle = "#3b2f27";
  ctx.lineWidth = 2;
  const rebar = (y: number, dir: number, seed: number) => {
    for (let i = 0; i < 5; i++) {
      const x = BRIDGE_X - BRIDGE_HW + 14 + i * ((BRIDGE_HW * 2 - 28) / 4);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (hash(seed + i) - 0.5) * 14, y + dir * (16 + hash(seed + i + 9) * 18));
      ctx.stroke();
    }
  };
  if (brokeTop) rebar(y0, -1, 77);
  if (brokeBottom) rebar(y1 + 6, 1, 99);
}

/** Опора моста: камень в воде с бурунчиком. */
function pillar(ctx: CanvasRenderingContext2D, y: number, t: number) {
  ctx.fillStyle = "rgba(230, 248, 255, 0.4)";
  ctx.beginPath();
  ctx.ellipse(BRIDGE_X, y + 22, BRIDGE_HW * 0.62 + Math.sin(t * 2 + y) * 3, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = OUT;
  ctx.fillRect(BRIDGE_X - BRIDGE_HW * 0.46 - 3, y - 4, BRIDGE_HW * 0.92 + 6, 30);
  ctx.fillStyle = "#77706a";
  ctx.fillRect(BRIDGE_X - BRIDGE_HW * 0.46, y - 2, BRIDGE_HW * 0.92, 25);
}

export function drawBridge(ctx: CanvasRenderingContext2D, sim: Sim, top: number, bottom: number, t: number) {
  if (sim.indoors || sim.street || sim.tunnel || sim.ship) return;
  if (bottom < BRIDGE_Y0 - 180) return;
  // Настил заходит на песок острова, а не обрывается у воды.
  const y0 = BRIDGE_Y0 - 150;
  const from = Math.max(y0, top - 60);
  const to = Math.min(BRIDGE_Y1, bottom + 60);
  if (to <= from) return;
  const down = sim.bridgeDown || sim.stageN > 4;
  loadBridgeArt();
  const deckIm = pics.deck;
  const partsIm = pics.parts;
  ctx.save();
  if (deckIm && partsIm) {
    // Опоры в воде (видны в пролёте и чуть по бокам).
    for (let y = BRIDGE_Y0 + 120; y < BRIDGE_Y1; y += 260) {
      if (y < from - 140 || y > to + 140) continue;
      const [, , pw, ph] = PARTS.pillar;
      part(ctx, partsIm, "pillar", BRIDGE_X - (pw * K * 0.72) / 2, y - ph * K * 0.72 * 0.62, 0.72);
    }
    if (!down) deckArt(ctx, deckIm, from, to);
    else {
      if (from < BRIDGE_GAP0) {
        const cut = BRIDGE_GAP0 + 22 - PARTS.endBottom[3] * K * 0.7;
        if (from < cut) deckArt(ctx, deckIm, from, Math.min(to, cut));
        brokenEnd(ctx, partsIm, BRIDGE_GAP0, true);
      }
      if (to > BRIDGE_GAP1) {
        const cut = BRIDGE_GAP1 - 22 + PARTS.endTop[3] * K * 0.7;
        if (to > cut) deckArt(ctx, deckIm, Math.max(from, cut), to);
        brokenEnd(ctx, partsIm, BRIDGE_GAP1, false);
      }
      // Обломки в воде: в первые секунды выше, потом оседают.
      const k = sim.bridgeDown ? Math.min(1, sim.bridgeT / 3) : 1;
      for (let i = 0; i < 7; i++) {
        const name = `debris${i % 5}` as "debris0";
        const [, , dw, dh] = PARTS[name];
        const sc = 0.8 + hash(i + 41) * 0.35;
        const x = BRIDGE_X + (hash(i + 3) - 0.5) * RAIL * 2.4;
        const y = BRIDGE_GAP0 + 70 + hash(i + 11) * (BRIDGE_GAP1 - BRIDGE_GAP0 - 140);
        ctx.save();
        ctx.translate(x, y + k * 5);
        ctx.rotate((hash(i + 29) - 0.5) * 0.9);
        ctx.globalAlpha = 1 - k * 0.2;
        part(ctx, partsIm, name, (-dw * K * sc) / 2, (-dh * K * sc) / 2, sc);
        ctx.restore();
      }
    }
  } else {
  // Пока картинки не загрузились — мост кодом.
  // Опоры под настилом (у обрушенного пролёта — тоже, они устояли).
  for (let y = BRIDGE_Y0 + 120; y < BRIDGE_Y1; y += 260) if (y > from - 40 && y < to + 40) pillar(ctx, y, t);
  if (!down) {
    deck(ctx, from, to, false, false);
  } else {
    if (from < BRIDGE_GAP0) deck(ctx, from, Math.min(to, BRIDGE_GAP0), false, true);
    if (to > BRIDGE_GAP1) deck(ctx, Math.max(from, BRIDGE_GAP1), to, true, false);
    // Обломки в воде: в первые секунды ярче и выше, потом уходят под воду.
    const k = sim.bridgeDown ? Math.min(1, sim.bridgeT / 3) : 1;
    for (let i = 0; i < 9; i++) {
      const x = BRIDGE_X + (hash(i + 3) - 0.5) * BRIDGE_HW * 2.6;
      const y = BRIDGE_GAP0 + 30 + hash(i + 11) * (BRIDGE_GAP1 - BRIDGE_GAP0 - 60);
      const w = 26 + hash(i + 19) * 34;
      const h = 14 + hash(i + 23) * 16;
      ctx.save();
      ctx.translate(x, y + k * 6);
      ctx.rotate((hash(i + 29) - 0.5) * 1.4);
      ctx.globalAlpha = 1 - k * 0.45;
      ctx.fillStyle = OUT;
      ctx.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
      ctx.fillStyle = i % 3 ? "#57565a" : "#77706a";
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
      ctx.strokeStyle = "rgba(230, 248, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + h * 0.5 + 4, w * 0.7, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  }
  if (down) {
    // Круги по воде сразу после обрушения.
    if (sim.bridgeDown && sim.bridgeT < 3) {
      for (let i = 0; i < 5; i++) {
        const y = BRIDGE_GAP0 + 40 + i * 60;
        const p = (sim.bridgeT * 0.8 + i * 0.13) % 1;
        ctx.strokeStyle = `rgba(240, 252, 255, ${((1 - p) * 0.7 * (1 - sim.bridgeT / 3)).toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(BRIDGE_X + (hash(i) - 0.5) * 60, y, 20 + p * 90, 8 + p * 30, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  // Заряд на мосту: оранжевый ящик с полосами, антенной и лампой; лампа мигает всё чаще, полоска на экранчике тает.
  if (sim.bridgePhase === 2 && fireworksReady()) {
    // Смешной «заряд»: ящик праздничного салюта, сверху — будильник с глазами; чем ближе взрыв, тем чаще звенит.
    const left = Math.max(0, Math.min(1, sim.bridgeFuse / 2.2));
    const ring = Math.sin(t * (8 + (1 - left) * 26)) > 0;
    const shake = ring ? Math.sin(t * 90) * (1 + (1 - left) * 2) : 0;
    // Рядом: ящик салюта и будильник на ящике (с верёвкой — «таймер»).
    drawFireworks(ctx, BRIDGE_X - 20, BRIDGE_Y0 + 50, ring);
    drawClock(ctx, BRIDGE_X + 22 + shake, BRIDGE_Y0 + 50, ring);
  } else if (sim.bridgePhase === 2) {
    const left = Math.max(0, Math.min(1, sim.bridgeFuse / 2.2));
    const blink = Math.sin(t * (10 + (1 - left) * 18)) > 0;
    const cx = BRIDGE_X;
    const cy = BRIDGE_Y0 + 34;
    const w = 40;
    const h = 26;
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + h / 2 + 2, w * 0.6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Корпус.
    ctx.fillStyle = "#e8781e";
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 4);
    ctx.fill();
    ctx.stroke();
    // Полосы «опасно» снизу.
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w / 2 + 2, cy + h / 2 - 8, w - 4, 6);
    ctx.clip();
    ctx.fillStyle = "#1b1410";
    ctx.fillRect(cx - w / 2, cy + h / 2 - 8, w, 6);
    ctx.fillStyle = "#ffd23a";
    for (let x = -w; x < w; x += 8) {
      ctx.beginPath();
      ctx.moveTo(cx + x, cy + h / 2 - 2);
      ctx.lineTo(cx + x + 4, cy + h / 2 - 2);
      ctx.lineTo(cx + x + 10, cy + h / 2 - 8);
      ctx.lineTo(cx + x + 6, cy + h / 2 - 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Экранчик с тающей полоской.
    ctx.fillStyle = "#132018";
    ctx.fillRect(cx - 13, cy - 8, 20, 8);
    ctx.fillStyle = left < 0.35 ? "#ff5a3a" : "#5dff8a";
    ctx.fillRect(cx - 12, cy - 7, 18 * left, 6);
    // Ручка и уголки.
    ctx.strokeStyle = "#3a3a3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - h / 2);
    ctx.quadraticCurveTo(cx, cy - h / 2 - 7, cx + 8, cy - h / 2);
    ctx.stroke();
    // Антенна.
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 + 5, cy - h / 2);
    ctx.lineTo(cx - w / 2 + 2, cy - h / 2 - 16);
    ctx.stroke();
    // Лампа со свечением.
    const lx = cx + 12;
    const ly = cy - 4;
    if (blink) {
      const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 22);
      g.addColorStop(0, "rgba(255, 70, 50, 0.7)");
      g.addColorStop(1, "rgba(255, 70, 50, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(lx - 22, ly - 22, 44, 44);
    }
    ctx.fillStyle = blink ? "#ff3a2a" : "#6a1a14";
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
