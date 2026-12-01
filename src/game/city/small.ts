import { type Ctx, type CityProp, mulberry } from "./model";
import { hashSeed, OUT, shadeHex } from "./paint";

// Рисунок мелких предметов
export function drawSmall(g: Ctx, p: CityProp, wreck: boolean) {
  const rnd = mulberry(p.seed);
  const t = p.type;
  g.lineJoin = "round";
  const shadow = (rx: number, ry: number, ox = 2, oy = 3) => {
    g.fillStyle = "rgba(10,10,8,0.32)";
    g.beginPath();
    g.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  if (t === "barrier") {
    shadow(30, 11);
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(-30, -10.5, 60, 21, 3);
    g.fill();
    g.fillStyle = "#b9b6ac";
    g.beginPath();
    g.roundRect(-28.6, -9.2, 57.2, 18.4, 2.4);
    g.fill();
    g.fillStyle = "#d6d3c8";
    g.fillRect(-26, -7.6, 52, 5);
    g.fillStyle = "#e8b920";
    for (let i = 0; i < 4; i++) g.fillRect(-24 + i * 13, 3, 6, 4);
    if (hashSeed(p.seed) > 0.5) {
      g.strokeStyle = "rgba(40,38,34,0.6)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-6, -9);
      g.lineTo(-2, 0);
      g.lineTo(-8, 9);
      g.stroke();
    }
  } else if (t === "sawhorse") {
    shadow(20, 8);
    g.strokeStyle = OUT;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-18, 0);
    g.lineTo(18, 0);
    g.stroke();
    g.strokeStyle = "#e8e4d8";
    g.lineWidth = 5.4;
    g.beginPath();
    g.moveTo(-18, 0);
    g.lineTo(18, 0);
    g.stroke();
    g.strokeStyle = "#c4483c";
    g.lineWidth = 5.4;
    g.setLineDash([5, 5]);
    g.beginPath();
    g.moveTo(-18, 0);
    g.lineTo(18, 0);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = OUT;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-14, -8);
    g.lineTo(-14, 8);
    g.moveTo(14, -8);
    g.lineTo(14, 8);
    g.stroke();
  } else if (t === "cone") {
    const down = p.door === 1;
    shadow(6, 3.4, 1.4, 2.4);
    g.fillStyle = OUT;
    g.beginPath();
    if (down) g.ellipse(0, 0, 9, 5.4, 0.3, 0, Math.PI * 2);
    else g.arc(0, 0, 6.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e8742a";
    g.beginPath();
    if (down) g.ellipse(0, 0, 7.6, 4.2, 0.3, 0, Math.PI * 2);
    else g.arc(0, 0, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f4efd8";
    g.beginPath();
    if (down) g.ellipse(-1, 0, 2.6, 4, 0.3, 0, Math.PI * 2);
    else g.arc(0, 0, 2.6, 0, Math.PI * 2);
    g.fill();
  } else if (t === "dumpster") {
    shadow(30, 17, 3, 4);
    const col = ["#3f7a4a", "#3b6ea8", "#6a6a6e"][p.hue % 3]!;
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(-27, -16, 54, 32, 3);
    g.fill();
    g.fillStyle = shadeHex(col, 0.8);
    g.beginPath();
    g.roundRect(-25.6, -14.6, 51.2, 29.2, 2);
    g.fill();
    if (p.door === 1) {
      // Крышка открыта: видно мусор.
      g.fillStyle = "#26231e";
      g.fillRect(-23, -12, 46, 24);
      for (let i = 0; i < 10; i++) {
        g.fillStyle = ["#d8d2c4", "#6a8a48", "#c4483c", "#8a6a40"][i % 4]!;
        g.beginPath();
        g.ellipse(-18 + rnd() * 36, -9 + rnd() * 18, 3 + rnd() * 4, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = col;
      g.save();
      g.translate(-25, -14);
      g.rotate(-0.5);
      g.fillRect(0, -3, 22, 4);
      g.restore();
    } else {
      g.fillStyle = col;
      g.beginPath();
      g.roundRect(-24, -13, 48, 26, 2);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.2)";
      g.fillRect(-22, -11, 44, 3);
      g.strokeStyle = "rgba(0,0,0,0.3)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(0, -13);
      g.lineTo(0, 13);
      g.stroke();
    }
  } else if (t === "lamp") {
    const broken = p.dmg > 0.4;
    shadow(5, 2.6, 2, 3);
    g.fillStyle = OUT;
    g.beginPath();
    g.arc(0, 0, 5.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#5a636a";
    g.beginPath();
    g.arc(0, 0, 3.6, 0, Math.PI * 2);
    g.fill();
    // Столб, лежащий вдоль земли с головой на конце (в проекции сверху — короткая тень).
    g.strokeStyle = "rgba(10,10,8,0.3)";
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(34, 8);
    g.stroke();
    g.fillStyle = "rgba(10,10,8,0.3)";
    g.beginPath();
    g.ellipse(36, 9, 7, 3.4, 0.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 4.2;
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(0, -34);
    g.stroke();
    g.strokeStyle = "#7c868e";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(0, -34);
    g.stroke();
    g.strokeStyle = OUT;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, -34);
    g.lineTo(broken ? 7 : 14, broken ? -30 : -37);
    g.stroke();
    g.fillStyle = OUT;
    g.beginPath();
    g.ellipse(broken ? 9 : 17, broken ? -29 : -37, 7.4, 4.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = broken ? "#3a3a3c" : "#e8e4d8";
    g.beginPath();
    g.ellipse(broken ? 9 : 17, broken ? -29 : -37, 5.6, 2.8, 0, 0, Math.PI * 2);
    g.fill();
  } else if (t === "hydrant") {
    shadow(7, 4, 2, 3);
    g.fillStyle = OUT;
    g.beginPath();
    g.arc(0, 0, 7.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#c4483c";
    g.beginPath();
    g.arc(0, 0, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e0a0a0";
    g.beginPath();
    g.arc(-1.6, -1.6, 2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#8a2a24";
    g.fillRect(-9, -2, 18, 4);
  } else if (t === "bin") {
    shadow(9, 5, 2, 3);
    g.fillStyle = OUT;
    g.beginPath();
    g.arc(0, 0, 8.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#4a5560";
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1c2024";
    g.beginPath();
    g.arc(0, 0, 4.8, 0, Math.PI * 2);
    g.fill();
    if (p.door === 1) {
      for (let i = 0; i < 5; i++) {
        g.fillStyle = ["#d8d2c4", "#c4483c", "#6a8a48"][i % 3]!;
        g.beginPath();
        g.ellipse((rnd() - 0.5) * 24, (rnd() - 0.5) * 20, 2.6, 1.8, rnd() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (t === "bench") {
    shadow(26, 9, 2, 4);
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(-24, -8, 48, 16, 3);
    g.fill();
    g.fillStyle = "#8a6038";
    for (let i = 0; i < 4; i++) g.fillRect(-22, -7 + i * 3.6, 44, 3);
    g.fillStyle = "#5a4a38";
    g.fillRect(-22, -8, 3, 16);
    g.fillRect(19, -8, 3, 16);
  } else if (t === "kiosk") {
    shadow(26, 20, 3, 4);
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(-24, -19, 48, 38, 3);
    g.fill();
    g.fillStyle = ["#c9a24a", "#5a8a6a", "#a8484a"][p.hue % 3]!;
    g.beginPath();
    g.roundRect(-22.6, -17.6, 45.2, 35.2, 2);
    g.fill();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? "#f4efd8" : "#c4483c";
      g.fillRect(-22 + i * 7.4, -17, 7.4, 12);
    }
    g.fillStyle = "#1c2024";
    g.fillRect(-14, -3, 28, 12);
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(-14, -3, 28, 3);
  } else if (t === "cart") {
    shadow(15, 8, 2, 3);
    g.strokeStyle = "#aab4ba";
    g.lineWidth = 1.4;
    g.beginPath();
    g.roundRect(-13, -8, 26, 16, 2);
    for (let i = -2; i <= 2; i++) {
      g.moveTo(i * 5, -8);
      g.lineTo(i * 5, 8);
    }
    g.moveTo(-13, 0);
    g.lineTo(13, 0);
    g.moveTo(13, -8);
    g.lineTo(21, -10);
    g.stroke();
    g.fillStyle = OUT;
    for (const [wx, wy] of [
      [-11, -8],
      [11, -8],
      [-11, 8],
      [11, 8],
    ] as const) {
      g.beginPath();
      g.arc(wx, wy, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  } else if (t === "tires") {
    shadow(15, 9, 2, 3);
    for (let i = 0; i < 3; i++) {
      const tx = (i - 1) * 10 + (rnd() - 0.5) * 4;
      const ty = (rnd() - 0.5) * 6;
      g.fillStyle = OUT;
      g.beginPath();
      g.arc(tx, ty, 9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#2a2c30";
      g.beginPath();
      g.arc(tx, ty, 7.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#6a6a6e";
      g.beginPath();
      g.arc(tx, ty, 3.2, 0, Math.PI * 2);
      g.fill();
    }
  } else if (t === "crate") {
    shadow(12, 9, 2, 3);
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(-11, -9, 22, 18, 2);
    g.fill();
    g.fillStyle = "#a47a44";
    g.beginPath();
    g.roundRect(-9.6, -7.6, 19.2, 15.2, 1.4);
    g.fill();
    g.strokeStyle = "#6a4c28";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-9, -7);
    g.lineTo(9, 7);
    g.moveTo(9, -7);
    g.lineTo(-9, 7);
    g.stroke();
  } else if (t === "debris") {
    for (let i = 0; i < 9; i++) {
      const cols = ["#6a6a64", "#8a8982", "#5a5650", "#7a5a38", "#b0aea4"];
      g.fillStyle = cols[i % 5]!;
      g.beginPath();
      g.ellipse((rnd() - 0.5) * 34, (rnd() - 0.5) * 22, 2 + rnd() * 6, 1.6 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "rgba(240,236,220,0.8)";
    for (let i = 0; i < 4; i++) g.fillRect((rnd() - 0.5) * 30, (rnd() - 0.5) * 20, 5, 3.4);
  } else if (t === "stopsign") {
    const bent = p.dmg > 0.4;
    shadow(5, 2.6, 2, 3);
    g.fillStyle = OUT;
    g.beginPath();
    g.arc(0, 0, 3.6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#7c868e";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(bent ? 8 : 0, -26);
    g.stroke();
    g.fillStyle = OUT;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = (bent ? 8 : 0) + Math.cos(a) * 10;
      const py = -30 + Math.sin(a) * 10;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.fill();
    g.fillStyle = "#c4483c";
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = (bent ? 8 : 0) + Math.cos(a) * 8.2;
      const py = -30 + Math.sin(a) * 8.2;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.fill();
    g.fillStyle = "#f4efd8";
    g.fillRect((bent ? 8 : 0) - 5, -32, 10, 3);
  } else if (t === "mailbox") {
    shadow(8, 5, 2, 3);
    g.fillStyle = OUT;
    g.beginPath();
    g.roundRect(-7, -6, 14, 12, 3);
    g.fill();
    g.fillStyle = "#3b6ea8";
    g.beginPath();
    g.roundRect(-5.6, -4.6, 11.2, 9.2, 2.4);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.3)";
    g.fillRect(-4, -4, 8, 2);
  } else if (t === "busstop") {
    shadow(34, 14, 3, 4);
    g.strokeStyle = OUT;
    g.lineWidth = 3;
    g.strokeRect(-30, -11, 60, 22);
    g.fillStyle = "rgba(150,200,216,0.3)";
    g.fillRect(-30, -11, 60, 22);
    g.fillStyle = "#5a6670";
    g.fillRect(-30, -11, 3, 22);
    g.fillRect(27, -11, 3, 22);
    g.fillStyle = "#8a6038";
    g.fillRect(-18, 3, 36, 5);
    g.fillStyle = "#e8b920";
    g.fillRect(-26, -9, 14, 5);
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.fillRect(-4, -9, 30, 2);
    g.strokeStyle = "rgba(220,240,246,0.8)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(8, -6);
    g.lineTo(14, 2);
    g.lineTo(6, 8);
    g.moveTo(14, 2);
    g.lineTo(22, 6);
    g.stroke();
  }
  else if (t === "fence") {
    const len = 90 + (p.seed % 80);
    const n = Math.max(3, Math.round(len / 26));
    const sag = hashSeed(p.seed) > 0.55 ? 1 + Math.floor(rnd() * (n - 2)) : -1;
    g.strokeStyle = "rgba(10,10,8,0.28)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-len / 2 + 2, 4);
    g.lineTo(len / 2 + 2, 4);
    g.stroke();
    for (let i = 0; i < n; i++) {
      const x0 = -len / 2 + (i / n) * len;
      const x1 = -len / 2 + ((i + 1) / n) * len;
      const down = i === sag;
      g.strokeStyle = "rgba(170,180,188,0.75)";
      g.lineWidth = 0.9;
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const xx = x0 + ((x1 - x0) * k) / 6;
        const yy = down ? 6 + (k % 2 ? 3 : -2) + rnd() * 3 : k % 2 ? -3 : 3;
        if (k === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
    }
    for (let i = 0; i <= n; i++) {
      const x = -len / 2 + (i / n) * len;
      const lean = i === sag || i === sag + 1 ? 0.5 : 0;
      g.fillStyle = OUT;
      g.fillRect(x - 2.2, -6, 4.4, 12 + lean * 4);
      g.fillStyle = "#7c868e";
      g.fillRect(x - 1.2, -5, 2.4, 10);
    }
  } else if (t === "rubble") {
    shadow(44, 24, 4, 5);
    const tones = ["#6a6a64", "#8a8982", "#5a5650", "#7a5a38", "#a09e94", "#4a4a46"];
    for (let i = 0; i < 18; i++) {
      const cx = (rnd() - 0.5) * 84 * (1 - (i / 18) * 0.5);
      const cy = (rnd() - 0.5) * 44 * (1 - (i / 18) * 0.5);
      const sz = 5 + rnd() * 9;
      g.save();
      g.translate(cx, cy);
      g.rotate(rnd() * 6);
      g.fillStyle = OUT;
      g.fillRect(-sz - 1, -sz * 0.7 - 1, sz * 2 + 2, sz * 1.4 + 2);
      g.fillStyle = tones[i % tones.length]!;
      g.fillRect(-sz, -sz * 0.7, sz * 2, sz * 1.4);
      g.fillStyle = "rgba(255,255,255,0.14)";
      g.fillRect(-sz, -sz * 0.7, sz * 2, 2.4);
      g.restore();
    }
    g.strokeStyle = "#9a5a30";
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const rx = (rnd() - 0.5) * 60;
      const ry = (rnd() - 0.5) * 26;
      g.moveTo(rx, ry);
      g.lineTo(rx + (rnd() - 0.5) * 34, ry + (rnd() - 0.5) * 24);
    }
    g.stroke();
  } else if (t === "weeds") {
    for (let i = 0; i < 11; i++) {
      const cx = (rnd() - 0.5) * 50;
      const cy = (rnd() - 0.5) * 30;
      const rr = 7 + rnd() * 9;
      g.fillStyle = "rgba(10,18,8,0.28)";
      g.beginPath();
      g.arc(cx + 2, cy + 3, rr, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 11; i++) {
      const cx = (rnd() - 0.5) * 50;
      const cy = (rnd() - 0.5) * 30;
      const rr = 7 + rnd() * 9;
      g.fillStyle = "#1f4a22";
      g.beginPath();
      g.arc(cx, cy, rr + 1.4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ["#3a7a34", "#4a8a3a", "#5a9a40"][i % 3]!;
      g.beginPath();
      g.arc(cx, cy, rr, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(170,220,110,0.5)";
      g.beginPath();
      g.arc(cx - rr * 0.3, cy - rr * 0.3, rr * 0.5, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 5; i++) {
      g.fillStyle = ["#fff6fa", "#ffd86a", "#ffc2d8"][i % 3]!;
      g.beginPath();
      g.arc((rnd() - 0.5) * 46, (rnd() - 0.5) * 26, 2, 0, Math.PI * 2);
      g.fill();
    }
  } else if (t === "pallet") {
    shadow(21, 17, 3, 4);
    g.fillStyle = OUT;
    g.fillRect(-19, -16, 38, 32);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#a47a44" : "#98703f";
      g.fillRect(-17.6, -14.6 + i * 7.4, 35.2, 6);
    }
    g.fillStyle = "#6a4c28";
    g.fillRect(-17.6, -15, 3, 30);
    g.fillRect(14.6, -15, 3, 30);
    if (hashSeed(p.seed) > 0.45) {
      g.fillStyle = OUT;
      g.fillRect(-12, -11, 24, 22);
      g.fillStyle = ["#b08650", "#5e6e46", "#8a98a4"][p.hue % 3]!;
      g.fillRect(-10.6, -9.6, 21.2, 19.2);
      g.strokeStyle = "rgba(0,0,0,0.3)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-10, 0);
      g.lineTo(10, 0);
      g.stroke();
    }
  }
  void wreck;
}
