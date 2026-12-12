import { fieldObj, fieldPattern } from "./fieldArt";
import { drawHeliArt, drawHeroCar, drawTunnelPile, drawWreckArt } from "./heroCar";
import { drawTunnelArt, drawTunnelBeyond, TUNNEL_ART_HALF } from "./tunnelArt";
import { TUNNEL_B, TUNNEL_DEEP, TUNNEL_L, TUNNEL_PILE, TUNNEL_R, TUNNEL_T, TUNNEL_WRECKS, TUNNEL_PARKED, DOZER_X } from "../world";
import { asset } from "../asset";
import { drawCar34, CAR_DEPTH } from "../city/carArt34";
import { SPEC } from "../city/model";
import { drawVehicle } from "../city/vehicles";
import type { CityProp } from "../city";

/** Ширина картинки завала (чуть заходит на стены) и где стоят передние колёса. */
const PILE_W = 262;
const PILE_BOTTOM = TUNNEL_PILE;

// Тоннель, бункер, подсветка помещений
export function drawTunnel(ctx: CanvasRenderingContext2D, fixT: number, sealing: boolean, t: number, pileOpen = 0) {
  const l = TUNNEL_L;
  const r = TUNNEL_R;
  const top = TUNNEL_T;
  const bot = TUNNEL_B;
  // Туннель тянется вниз за край экрана: въезда не видно, зомби приходят из темноты.
  const far = TUNNEL_DEEP + 600;
  const art = drawTunnelArt(ctx, top - 80, far);
  if (!art) {
    ctx.fillStyle = "#2a2e34";
    ctx.fillRect(l - 80, top - 80, r - l + 160, far - top + 80);
    ctx.fillStyle = "#3a3e44";
    ctx.fillRect(l + 18, top, r - l - 36, far - top);
    ctx.strokeStyle = "#6a6558";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(l + 28, top);
    ctx.lineTo(l + 28, far);
    ctx.moveTo(r - 28, top);
    ctx.lineTo(r - 28, far);
    ctx.stroke();
    ctx.strokeStyle = "rgba(230, 210, 140, 0.35)";
    ctx.setLineDash([16, 22]);
    ctx.beginPath();
    ctx.moveTo(0, top + 20);
    ctx.lineTo(0, far);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let y = top + 40; y < far; y += 92) {
      const flick = Math.sin(t * 6 + y) > 0.92 ? 0.15 : 0.55;
      ctx.fillStyle = `rgba(255, 214, 140, ${flick})`;
      ctx.fillRect(-10, y, 20, 6);
    }
  }
  // затемнение вглубь и дневной свет у въезда — на всю ширину вместе со стенами
  const gl = art ? -TUNNEL_ART_HALF : l;
  const gw = art ? TUNNEL_ART_HALF * 2 : r - l;
  const dark = ctx.createLinearGradient(0, top, 0, top + 220);
  dark.addColorStop(0, "rgba(4, 6, 10, 0.92)");
  dark.addColorStop(1, "rgba(4, 6, 10, 0)");
  ctx.fillStyle = dark;
  ctx.fillRect(gl, top - 80, gw, 320);
  // За стенами — толща земли: тёмная, ничего не видно.
  if (!art || !drawTunnelBeyond(ctx, top - 2400, far + 2400)) drawRock(ctx, art ? TUNNEL_ART_HALF : r + 46, top - 2400, far + 2400);
  if (!art) {
    ctx.fillStyle = "#1c2128";
    ctx.fillRect(l - 46, top, 46, far - top);
    ctx.fillRect(r, top, 46, far - top);
    ctx.fillStyle = "#4a515a";
    for (let y = top; y < far; y += 28) {
      ctx.fillRect(l - 8, y, 10, 16);
      ctx.fillRect(r - 2, y, 10, 16);
    }
  }
  // Завал — одной картинкой в 3/4 от стены до стены; пока она грузится — машины по отдельности.
  // Бульдозер раздвигает завал: левая половина уезжает к левой стене, правая — к правой, посередине проезд.
  if (pileOpen > 0) {
    const sh = pileOpen * 0.85;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-TUNNEL_ART_HALF - 40, PILE_BOTTOM - 400, TUNNEL_ART_HALF + 40, 420);
    ctx.clip();
    ctx.translate(-PILE_W * 0.32 * sh, 0);
    ctx.scale(1 - sh * 0.35, 1);
    drawTunnelPile(ctx, 0, PILE_W, PILE_BOTTOM);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, PILE_BOTTOM - 400, TUNNEL_ART_HALF + 40, 420);
    ctx.clip();
    ctx.translate(PILE_W * 0.32 * sh, 0);
    ctx.scale(1 - sh * 0.35, 1);
    drawTunnelPile(ctx, 0, PILE_W, PILE_BOTTOM);
    ctx.restore();
  } else if (!drawTunnelPile(ctx, 0, PILE_W, PILE_BOTTOM)) {
    // Пока картинка грузится — старые машины по отдельности, на том же месте наверху.
    ctx.save();
    ctx.translate(0, PILE_BOTTOM - 60);
    ctx.fillStyle = "rgba(20, 16, 12, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-20, -90, 70, 18, -0.4, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = "rgba(220, 230, 240, 0.35)";
      ctx.fillRect(-40 + (i * 17) % 90, -100 + (i % 5) * 14, 2 + (i % 3), 1);
    }
    const order = TUNNEL_WRECKS.map((w, i) => ({ ...w, i })).sort((a, b) => a.y - b.y);
    let wreckArt = true;
    for (const w of order) if (!drawWreckArt(ctx, w.i, w.x, w.y, w.ang, w.len)) { wreckArt = false; drawWreck(ctx, w.x, w.y, w.ang, w.hue, w.len); }
    // доски и пыль поверх — только у машин, нарисованных кодом
    if (!wreckArt) drawDebris(ctx);
    ctx.restore();
  }
  drawParked(ctx, t);
  if (sealing && fixT > 0) {
    const k = Math.min(1, fixT / 1.5);
    ctx.fillStyle = "#5c584e";
    for (let i = 0; i < 8; i++) {
      const y = bot - 28 - i * 10 * k;
      ctx.fillRect(-70 + (i % 3) * 8, y, 140 - (i % 2) * 16, 12);
    }
  }
}


/** Брошенные машины у стен; у некоторых ещё мигает аварийка. */
function drawParked(ctx: CanvasRenderingContext2D, t: number) {
  const m = ctx.getTransform();
  const z = Math.hypot(m.a, m.b) || 1;
  const top = -m.f / z - 160;
  const bottom = top + ctx.canvas.height / z + 320;
  for (const car of TUNNEL_PARKED) {
    if (car.y < top || car.y > bottom) continue;
    if (!drawCar34(ctx, car.type, car.x, car.y, car.ang, false)) continue;
    if (!car.hazard || Math.sin(t * 5.2 + car.y) < 0.15) continue;
    const sp = SPEC[car.type]!;
    const fy = (sp.len / 2) * CAR_DEPTH;
    const y = car.y + fy - 6;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const sx of [-1, 1]) {
      const x = car.x + sx * (sp.wid / 2 - 6);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
      g.addColorStop(0, "rgba(255, 170, 40, 0.9)");
      g.addColorStop(0.3, "rgba(255, 130, 20, 0.35)");
      g.addColorStop(1, "rgba(255, 110, 10, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 16, y - 16, 32, 32);
    }
    ctx.restore();
  }
}


/** Тёмная толща за стенами туннеля (слева и справа от x = ±edge). */
function drawRock(ctx: CanvasRenderingContext2D, edge: number, y0: number, y1: number) {
  const span = 3000;
  ctx.fillStyle = "#24221f";
  ctx.fillRect(-edge - span, y0, span, y1 - y0);
  ctx.fillRect(edge, y0, span, y1 - y0);
  // У самой стены чуть светлее — бетон уходит в темноту, без резкой границы.
  for (const side of [-1, 1]) {
    const g = ctx.createLinearGradient(side * edge, 0, side * (edge + 90), 0);
    g.addColorStop(0, "rgba(70, 67, 61, 1)");
    g.addColorStop(1, "rgba(36, 34, 31, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(side > 0 ? edge : -edge - 90, y0, 90, y1 - y0);
  }
}


function drawDebris(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#6a6458";
  for (let i = 0; i < 14; i++) {
    const x = -78 + (i % 5) * 28;
    const y = -210 + Math.floor(i / 5) * 46 + (i % 3) * 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 0.7);
    ctx.fillRect(-16, -5, 32, 10);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(90, 84, 72, 0.85)";
  ctx.beginPath();
  ctx.ellipse(-16, -120, 78, 22, -0.15, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Бульдозер в туннеле (вид сверху в 3/4, нос с отвалом вверх, к завалу). Пока нет картинки — кодом:
 * жёлтый корпус, гусеницы, кабина, отвал. working — мотор работает: дым из трубы, дрожь.
 */
let dozerImg: HTMLImageElement | null = null;
let dozerStarted = false;
export function drawDozer(ctx: CanvasRenderingContext2D, y: number, shake: number, working: boolean, t: number) {
  if (!dozerStarted && typeof Image !== "undefined") {
    dozerStarted = true;
    const im = new Image();
    im.onload = () => (dozerImg = im);
    im.src = asset("sprites/dozer.webp");
  }
  const x = DOZER_X + shake;
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 30, 48, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  if (dozerImg) {
    const w = 96;
    const h = (dozerImg.height / dozerImg.width) * w;
    ctx.drawImage(dozerImg, x - w / 2, y + 44 - h, w, h);
  } else {
    // Гусеницы.
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x - 40, y - 34, 18, 74);
    ctx.fillRect(x + 22, y - 34, 18, 74);
    ctx.fillStyle = "#4a4a4a";
    for (let i = 0; i < 9; i++) {
      const ty = y - 34 + ((i * 9 + (working ? t * 60 : 0)) % 74);
      ctx.fillRect(x - 40, ty, 18, 3);
      ctx.fillRect(x + 22, ty, 18, 3);
    }
    // Корпус и кабина.
    ctx.fillStyle = "#e0a91e";
    ctx.beginPath();
    ctx.roundRect(x - 24, y - 26, 48, 62, 6);
    ctx.fill();
    ctx.strokeStyle = "#1b1410";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#c48d12";
    ctx.fillRect(x - 24, y + 22, 48, 14);
    ctx.fillStyle = "#3d5560";
    ctx.beginPath();
    ctx.roundRect(x - 16, y - 6, 32, 24, 4);
    ctx.fill();
    ctx.stroke();
    // Отвал спереди (вверху).
    ctx.fillStyle = "#b7891a";
    ctx.beginPath();
    ctx.roundRect(x - 50, y - 50, 100, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6a6a6a";
    ctx.fillRect(x - 30, y - 36, 6, 12);
    ctx.fillRect(x + 24, y - 36, 6, 12);
    // Выхлопная труба.
    ctx.fillStyle = "#222";
    ctx.fillRect(x + 12, y + 4, 5, 14);
  }
  if (working) {
    for (let i = 0; i < 3; i++) {
      const k = (t * 1.6 + i / 3) % 1;
      ctx.fillStyle = `rgba(60, 60, 60, ${(0.5 * (1 - k)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x + 15 + k * 10, y + 2 - k * 50, 5 + k * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawShip(ctx: CanvasRenderingContext2D, t: number) {
  const ship = fieldObj("ship");
  const water = fieldPattern(ctx, "water", 260);
  if (ship && water) {
    // Море медленно плывёт назад — корабль идёт вперёд.
    ctx.save();
    ctx.translate(-((t * 22) % 260), Math.sin(t * 0.5) * 4);
    ctx.fillStyle = water;
    ctx.fillRect(-1300, -1000, 2860, 2000);
    ctx.restore();
    // Пена у борта и кильватерный след за кормой.
    for (let i = 0; i < 7; i++) {
      const k = (t * 0.5 + i / 7) % 1;
      ctx.fillStyle = `rgba(232, 244, 248, ${(0.16 * (1 - k)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(-380 - k * 260, Math.sin(i * 2.3) * 70, 40 + k * 60, 8 + k * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(8, 20, 28, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 330, 360, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Картинка корабля: палуба вписана в арену (см. SHIP_RAILS), лёгкая качка.
    ctx.save();
    ctx.translate(0, Math.sin(t * 0.9) * 1.5);
    ctx.drawImage(ship, -359.6, -245.3, 721.5, 567.8);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#1a4a62";
  ctx.fillRect(-900, -700, 1800, 1400);
  ctx.fillStyle = "rgba(232, 244, 248, 0.18)";
  for (let i = 0; i < 6; i++) {
    const y = -220 + i * 90 + Math.sin(t * 0.6 + i) * 8;
    ctx.beginPath();
    ctx.ellipse(Math.sin(t * 0.3 + i) * 40, y, 180, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#2a241c";
  ctx.beginPath();
  ctx.moveTo(-300, -120);
  ctx.lineTo(250, -150);
  ctx.lineTo(310, 0);
  ctx.lineTo(250, 150);
  ctx.lineTo(-300, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6a5640";
  ctx.fillRect(-270, -128, 520, 256);
  ctx.strokeStyle = "rgba(90, 70, 48, 0.55)";
  ctx.lineWidth = 2;
  for (let y = -110; y <= 110; y += 18) {
    ctx.beginPath();
    ctx.moveTo(-260, y);
    ctx.lineTo(240, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#d7c7a4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -24, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.lineTo(16, -24);
  ctx.moveTo(0, -40);
  ctx.lineTo(0, -8);
  ctx.stroke();
  ctx.fillStyle = "#3a342c";
  ctx.fillRect(-220, -70, 70, 90);
  ctx.fillStyle = "#8ea8b4";
  ctx.fillRect(-206, -54, 42, 22);
  ctx.fillStyle = "#c4a15a";
  for (let x = -240; x <= 230; x += 46) {
    ctx.fillRect(x, -132, 6, 10);
    ctx.fillRect(x, 124, 6, 10);
  }
}


export function drawHeli(ctx: CanvasRenderingContext2D, x: number, y: number, alt: number, rotor: number) {
  const lift = alt * 120;
  ctx.save();
  ctx.translate(x, y + 18);
  ctx.fillStyle = `rgba(12, 14, 10, ${0.18 + (1 - alt) * 0.22})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 105 - alt * 20, 24 - alt * 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (drawHeliArt(ctx, x, y, alt, rotor, lift)) return;
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#1c2218";
  ctx.fillRect(-6, -3, 28, 6);
  ctx.fillStyle = "#3e4a34";
  ctx.beginPath();
  ctx.roundRect(-28, -11, 46, 22, 8);
  ctx.fill();
  ctx.fillStyle = "#243028";
  ctx.fillRect(-8, -13, 22, 26);
  ctx.fillStyle = "#8ea8a4";
  ctx.fillRect(-4, -8, 14, 16);
  ctx.fillStyle = "#2a2418";
  ctx.fillRect(-30, -14, 8, 4);
  ctx.fillRect(-30, 10, 8, 4);
  ctx.fillStyle = "#c4a15a";
  ctx.fillRect(14, -3, 5, 6);
  const blur = 0.35 + alt * 0.45;
  ctx.save();
  ctx.translate(-2, 0);
  ctx.rotate(rotor);
  ctx.strokeStyle = `rgba(210, 214, 206, ${blur})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.lineTo(40, 0);
  ctx.moveTo(0, -40);
  ctx.lineTo(0, 40);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#6a6458";
  ctx.beginPath();
  ctx.arc(22, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


export function drawTunnelCar(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, ride?: CityProp | null, t = 0, lights = false, stalled = false, door = false, wear: 0 | 1 | 2 = 0) {
  if (drawHeroCar(ctx, x, y, ang, t, lights, stalled, door, wear)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  if (ride) {
    drawVehicle(ctx, ride, false);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(4, 10, 38, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e7d7a2";
  ctx.fillRect(-34, -15, 70, 30);
  ctx.fillStyle = "#c4b48a";
  ctx.fillRect(-34, -15, 70, 7);
  ctx.fillStyle = "#1c2430";
  ctx.fillRect(-6, -11, 20, 22);
  ctx.fillStyle = "#fff1c4";
  ctx.fillRect(32, -9, 6, 5);
  ctx.fillRect(32, 4, 6, 5);
  ctx.fillStyle = "#2a2e34";
  ctx.fillRect(-28, 11, 14, 6);
  ctx.fillRect(16, 11, 14, 6);
  ctx.restore();
}


function drawWreck(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, hue: string, len: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = "rgba(8, 8, 6, 0.35)";
  ctx.beginPath();
  ctx.ellipse(6, 10, len * 0.46, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hue;
  ctx.fillRect(-len / 2, -16, len, 32);
  ctx.fillStyle = "#14181e";
  ctx.fillRect(-len * 0.28, -12, len * 0.22, 14);
  ctx.fillRect(len * 0.05, -12, len * 0.2, 14);
  ctx.fillStyle = "#1a1e24";
  ctx.beginPath();
  ctx.moveTo(len / 2, -14);
  ctx.lineTo(len / 2 + 16, -4);
  ctx.lineTo(len / 2, 8);
  ctx.fill();
  ctx.fillStyle = "#2a2e34";
  ctx.fillRect(-len / 2 - 2, 10, 16, 8);
  ctx.fillRect(len / 2 - 18, 10, 16, 8);
  ctx.restore();
}


export function drawIndoorMood(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Одна заливка вместо двух (тёплая дымка + тёмные края): на телефоне каждая — весь экран.
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.78);
  g.addColorStop(0, "rgba(12, 9, 6, 0.22)");
  g.addColorStop(1, "rgba(5, 4, 3, 0.57)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
