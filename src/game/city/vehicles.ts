import { type Ctx, type CityProp, mulberry, SPEC, PAINT } from "./model";
import { OUT, paintOf, shadeHex } from "./paint";

// Рисунок машин
export function drawVehicle(g: Ctx, p: CityProp, wreck: boolean) {
  const sp = SPEC[p.type]!;
  const L = sp.len;
  const W = sp.wid;
  const hl = L / 2;
  const hw = W / 2;
  const rnd = mulberry(p.seed);
  const burnt = wreck || p.dmg > 0.85;
  const base = burnt ? "#1c1c1e" : paintOf(p);
  const dmg = wreck ? 1 : p.dmg;

  // Тень, у сгоревших ещё и гарь вокруг.
  g.fillStyle = "rgba(10,10,8,0.36)";
  g.beginPath();
  g.ellipse(3, 5, hl + 3, hw + 2, 0, 0, Math.PI * 2);
  g.fill();
  if (burnt) {
    g.fillStyle = "rgba(8,8,10,0.34)";
    g.beginPath();
    g.ellipse(2, 3, hl + 14, hw + 12, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Колёса: у одной машины может не хватать колеса или оно спущено.
  const wheels: [number, number][] = [
    [hl * 0.58, -hw + 1],
    [hl * 0.58, hw - 1],
    [-hl * 0.58, -hw + 1],
    [-hl * 0.58, hw - 1],
  ];
  if (L > 140) wheels.push([-hl * 0.3, -hw + 1], [-hl * 0.3, hw - 1]);
  const missing = burnt ? -1 : p.flat ? Math.floor(rnd() * wheels.length) : -2;
  wheels.forEach(([wx, wy], i) => {
    const flat = i === missing;
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(wx - 8.4, wy - (flat ? 3.2 : 4.4), 16.8, flat ? 6.4 : 8.8, 2.4);
    g.fill();
    g.fillStyle = flat ? "#3c3c3e" : "#2a2c30";
    g.beginPath();
    g.roundRect(wx - 7, wy - (flat ? 2.2 : 3.4), 14, flat ? 4.4 : 6.8, 2);
    g.fill();
    if (burnt) {
      g.fillStyle = "#6a6a6c";
      g.fillRect(wx - 3, wy - 1, 6, 2);
    }
  });

  // Кузов.
  const gradient = g.createLinearGradient(0, -hw, 0, hw);
  gradient.addColorStop(0, burnt ? "#3a3a3d" : shadeHex(base, 1.18));
  gradient.addColorStop(0.5, base);
  gradient.addColorStop(1, burnt ? "#101012" : shadeHex(base, 0.7));
  g.fillStyle = OUT;
  g.beginPath();
  g.roundRect(-hl - 1.6, -hw - 1.6, L + 3.2, W + 3.2, W * 0.3);
  g.fill();
  g.fillStyle = gradient;
  g.beginPath();
  g.roundRect(-hl, -hw, L, W, W * 0.28);
  g.fill();

  // Капот, багажник, швы панелей.
  g.strokeStyle = "rgba(0,0,0,0.28)";
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(hl * 0.36, -hw + 3);
  g.lineTo(hl * 0.36, hw - 3);
  g.moveTo(-hl * 0.62, -hw + 3);
  g.lineTo(-hl * 0.62, hw - 3);
  g.stroke();
  g.fillStyle = "rgba(255,255,255,0.16)";
  g.beginPath();
  g.roundRect(hl * 0.4, -hw + 3, hl * 0.5, 4, 2);
  g.fill();

  // Кабина и стёкла зависят от типа.
  const t = p.type;
  let cab0 = -hl * 0.3;
  let cab1 = hl * 0.22;
  if (t === "hatch") {
    cab0 = -hl * 0.46;
    cab1 = hl * 0.2;
  } else if (t === "suv") {
    cab0 = -hl * 0.5;
    cab1 = hl * 0.24;
  } else if (t === "pickup") {
    cab0 = hl * 0.0;
    cab1 = hl * 0.36;
  } else if (t === "van" || t === "ambulance") {
    cab0 = -hl * 0.62;
    cab1 = hl * 0.5;
  } else if (t === "truck") {
    cab0 = hl * 0.46;
    cab1 = hl * 0.92;
  } else if (t === "bus") {
    cab0 = -hl * 0.92;
    cab1 = hl * 0.84;
  }
  const roofCol = burnt ? "#232326" : shadeHex(base, 1.08);
  if (t === "truck") {
    // Кузов-фургон с рёбрами и ржавчиной.
    g.fillStyle = burnt ? "#1a1a1c" : shadeHex(PAINT[(p.hue + 4) % PAINT.length]!, 1.1);
    g.beginPath();
    g.roundRect(-hl + 3, -hw + 3, L * 0.5, W - 6, 4);
    g.fill();
    g.strokeStyle = "rgba(0,0,0,0.3)";
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = -hl + 16; x < -hl + L * 0.5; x += 14) {
      g.moveTo(x, -hw + 4);
      g.lineTo(x, hw - 4);
    }
    g.stroke();
  }
  g.fillStyle = OUT;
  g.beginPath();
  g.roundRect(cab0 - 1.2, -hw + 3.2, cab1 - cab0 + 2.4, W - 6.4, 7);
  g.fill();
  g.fillStyle = roofCol;
  g.beginPath();
  g.roundRect(cab0, -hw + 4.4, cab1 - cab0, W - 8.8, 6);
  g.fill();
  if (!burnt) {
    // Стёкла спереди и сзади, боковые полоски.
    const glass = dmg > 0.45 ? "#6e8794" : "#4f7a8e";
    g.fillStyle = glass;
    if (t !== "bus" && t !== "van" && t !== "ambulance") {
      g.beginPath();
      g.moveTo(cab1 - 1, -hw + 6);
      g.lineTo(cab1 + 9, -hw + 9);
      g.lineTo(cab1 + 9, hw - 9);
      g.lineTo(cab1 - 1, hw - 6);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(cab0 + 1, -hw + 6);
      g.lineTo(cab0 - 7, -hw + 9);
      g.lineTo(cab0 - 7, hw - 9);
      g.lineTo(cab0 + 1, hw - 6);
      g.closePath();
      g.fill();
    } else {
      g.beginPath();
      g.roundRect(cab1 - 4, -hw + 6, 10, W - 12, 3);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,0.32)";
    g.beginPath();
    g.moveTo(cab1 + 1, -hw + 8);
    g.lineTo(cab1 + 6, -hw + 10);
    g.lineTo(cab1 + 6, -hw + 16);
    g.closePath();
    g.fill();
    // Разбитое стекло: звезда трещин и дырки.
    if (dmg > 0.4) {
      g.strokeStyle = "rgba(220,240,246,0.8)";
      g.lineWidth = 0.9;
      const cx = cab1 + 4;
      const cy = (rnd() - 0.5) * (W - 22);
      g.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = rnd() * Math.PI * 2;
        g.moveTo(cx, cy);
        g.lineTo(cx + Math.cos(a) * (4 + rnd() * 6), cy + Math.sin(a) * (4 + rnd() * 6));
      }
      g.stroke();
      g.fillStyle = "rgba(10,14,18,0.8)";
      g.beginPath();
      g.arc(cx, cy, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    g.fillStyle = "rgba(10,10,12,0.85)";
    g.beginPath();
    g.roundRect(cab1 - 1, -hw + 6, 9, W - 12, 3);
    g.roundRect(cab0 - 7, -hw + 6, 8, W - 12, 3);
    g.fill();
  }

  // Особенности типов.
  if (!burnt) {
    if (t === "taxi") {
      g.fillStyle = "#1d252d";
      for (let i = 0; i < 8; i++) if (i % 2 === 0) g.fillRect(-hl * 0.4 + i * 6, -hw + 1.6, 6, 3);
      g.fillStyle = "#f4efd8";
      g.fillRect(-4, -4, 12, 8);
      g.fillStyle = "#1d252d";
      g.fillRect(-2, -2, 8, 1.6);
    }
    if (t === "police") {
      g.fillStyle = "#2b3a8a";
      g.fillRect(-hl * 0.7, -hw + 2, L * 0.7, 3);
      g.fillRect(-hl * 0.7, hw - 5, L * 0.7, 3);
      g.fillStyle = "#c4483c";
      g.fillRect(-6, -hw + 8, 8, 6);
      g.fillStyle = "#4a7ab0";
      g.fillRect(-6, hw - 14, 8, 6);
    }
    if (t === "ambulance") {
      g.fillStyle = "#c4483c";
      g.fillRect(-hl * 0.7, -hw + 2, L * 0.7, 3);
      g.fillRect(-hl * 0.7, hw - 5, L * 0.7, 3);
      g.fillRect(-9, -3, 18, 6);
      g.fillRect(-3, -9, 6, 18);
    }
    if (t === "bus") {
      g.fillStyle = "rgba(0,0,0,0.22)";
      for (let i = 0; i < 5; i++) g.fillRect(-hl * 0.8 + i * 26, -4, 14, 8);
      g.fillStyle = "rgba(255,255,255,0.25)";
      g.fillRect(-hl * 0.92, -hw + 9, L * 0.9, 2);
    }
    if (t === "pickup") {
      g.fillStyle = "#26292d";
      g.beginPath();
      g.roundRect(-hl * 0.92, -hw + 4, hl * 0.86, W - 8, 3);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.1)";
      g.fillRect(-hl * 0.9, -hw + 5, hl * 0.82, 2);
      if (rnd() < 0.5) {
        g.fillStyle = "#8a6a40";
        g.fillRect(-hl * 0.7, -6, 16, 12);
        g.fillStyle = "#6a4c28";
        g.fillRect(-hl * 0.4, -3, 12, 9);
      }
    }
    if (t === "suv") {
      g.strokeStyle = "rgba(0,0,0,0.5)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(cab0 + 4, -hw + 6);
      g.lineTo(cab1 - 6, -hw + 6);
      g.moveTo(cab0 + 4, hw - 6);
      g.lineTo(cab1 - 6, hw - 6);
      g.stroke();
    }
    // Фары: целые, разбитые, потухшие.
    g.fillStyle = dmg > 0.5 && rnd() < 0.6 ? "#4a4a4a" : "#fff2b8";
    g.fillRect(hl - 5, -hw + 3, 4.4, 6);
    g.fillStyle = dmg > 0.5 && rnd() < 0.6 ? "#4a4a4a" : "#fff2b8";
    g.fillRect(hl - 5, hw - 9, 4.4, 6);
    g.fillStyle = "#c4483c";
    g.fillRect(-hl + 0.6, -hw + 3, 3.6, 6);
    g.fillRect(-hl + 0.6, hw - 9, 3.6, 6);
  }

  // Открытые детали: дверь, капот, багажник.
  if (p.door !== 0 && !burnt) {
    const sd = p.door;
    g.save();
    g.translate(cab1 - 8, sd * (hw - 1));
    g.rotate(sd * 1.1);
    g.fillStyle = OUT;
    g.fillRect(-1.2, sd < 0 ? -1.2 : -1.2, 26, 5.4);
    g.fillStyle = burnt ? "#2a2a2c" : base;
    g.fillRect(0, 0, 24, 3);
    g.fillStyle = "#4f7a8e";
    g.fillRect(4, 0.4, 14, 2);
    g.restore();
  }
  if (p.hood && !burnt) {
    g.fillStyle = "rgba(10,10,12,0.5)";
    g.beginPath();
    g.roundRect(hl * 0.38, -hw + 4, hl * 0.52, W - 8, 4);
    g.fill();
    g.fillStyle = base;
    g.beginPath();
    g.moveTo(hl * 0.9, -hw + 5);
    g.lineTo(hl * 1.18, -hw - 6);
    g.lineTo(hl * 1.18, hw + 6);
    g.lineTo(hl * 0.9, hw - 5);
    g.closePath();
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.4;
    g.stroke();
  }
  if (p.trunk && !burnt) {
    g.fillStyle = "rgba(10,10,12,0.55)";
    g.beginPath();
    g.roundRect(-hl + 3, -hw + 5, hl * 0.3, W - 10, 3);
    g.fill();
    g.fillStyle = base;
    g.beginPath();
    g.moveTo(-hl + 3, -hw + 6);
    g.lineTo(-hl - 15, -hw - 3);
    g.lineTo(-hl - 15, hw + 3);
    g.lineTo(-hl + 3, hw - 6);
    g.closePath();
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.4;
    g.stroke();
  }

  // Следы износа: вмятины, царапины, ржавчина, пыль.
  const dents = Math.floor(dmg * 6);
  for (let i = 0; i < dents; i++) {
    const dx = (rnd() - 0.5) * (L - 20);
    const dy = (rnd() - 0.5) * (W - 10);
    g.fillStyle = "rgba(0,0,0,0.2)";
    g.beginPath();
    g.ellipse(dx, dy, 5 + rnd() * 9, 3 + rnd() * 5, rnd() * 3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.1)";
    g.beginPath();
    g.ellipse(dx - 1.5, dy - 1.2, 3 + rnd() * 5, 1.4 + rnd() * 2, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  if (dmg > 0.3 || burnt) {
    g.strokeStyle = burnt ? "rgba(150,70,24,0.7)" : "rgba(190,200,210,0.45)";
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = 0; i < 3 + dents; i++) {
      const sx = (rnd() - 0.5) * (L - 24);
      const sy = (rnd() - 0.5) * (W - 12);
      g.moveTo(sx, sy);
      g.lineTo(sx + 6 + rnd() * 12, sy + (rnd() - 0.5) * 8);
    }
    g.stroke();
  }
  if (dmg > 0.55 && !burnt) {
    g.fillStyle = "rgba(140,70,28,0.55)";
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse((rnd() - 0.5) * (L - 20), (rnd() - 0.5) * (W - 10), 3 + rnd() * 6, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (burnt) {
    g.fillStyle = "rgba(160,74,24,0.5)";
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.ellipse((rnd() - 0.5) * (L - 16), (rnd() - 0.5) * (W - 8), 4 + rnd() * 8, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Пыль и листья на крыше.
  g.fillStyle = `rgba(160,140,100,${(0.08 + (1 - Math.min(1, dmg)) * 0.1).toFixed(3)})`;
  g.beginPath();
  g.roundRect(cab0, -hw + 4.4, cab1 - cab0, W - 8.8, 6);
  g.fill();
  g.fillStyle = "rgba(150,110,40,0.7)";
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(cab0 + rnd() * (cab1 - cab0), (rnd() - 0.5) * (W - 14), 2.4, 1.2, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
}
