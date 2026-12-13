import type { Actions } from "./types";

// Способности: E — залп ракет. Удар о землю (ульта) срабатывает сам, без клавиши.
const ABILITY_KEYS = ["", "KeyE", ""];
const GAME_CODES = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowLeft",
  "ArrowDown",
  "ArrowRight",
  "Escape",
  "Digit1",
  "Digit2",
  "Digit3",
  "KeyP",
  "Space",
  "KeyF",
  "ShiftLeft",
  "ShiftRight",
]);

function radialDeadzone(x: number, y: number, dz = 0.18) {
  const m = Math.hypot(x, y);
  if (m < dz) return { x: 0, y: 0 };
  const scale = ((m - dz) / (1 - dz)) / m;
  return { x: x * scale, y: y * scale };
}

export class Input {
  keys = new Set<string>();
  forced = new Set<string>();
  touchX = 0;
  touchY = 0;
  touching = false;
  pauseQueued = false;
  pickQueued = -1;
  dodgeQueued = false;
  skillQueued = false;
  abilityQueued = -1;
  abilityHeld = -1;
  skillHeld = false;
  dodgeHeld = false;
  lastTap = 0;
  prevPause = false;
  stickPointer: number | null = null;
  stickMoved = false;
  stickOrigin = { x: 0, y: 0 };
  stickNow = { x: 0, y: 0 };
  canvas: HTMLCanvasElement | null = null;
  /** Чем ведут стик: палец или мышь (для отрисовки). */
  stickKind = "touch";

  attach(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.clear);
    document.addEventListener("visibilitychange", this.onVis);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
  }

  detach() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.clear);
    document.removeEventListener("visibilitychange", this.onVis);
    const canvas = this.canvas;
    if (canvas) {
      canvas.removeEventListener("pointerdown", this.onPointerDown);
      canvas.removeEventListener("pointermove", this.onPointerMove);
      canvas.removeEventListener("pointerup", this.onPointerUp);
      canvas.removeEventListener("pointercancel", this.onPointerUp);
    }
  }

  setKeys(codes: string[]) {
    this.forced = new Set(codes);
  }

  queuePause() {
    this.pauseQueued = true;
  }

  queuePick(i: number) {
    this.pickQueued = i;
  }

  queueDodge() {
    this.dodgeQueued = true;
  }

  queueSkill() {
    this.skillQueued = true;
  }

  queueAbility(i: number) {
    this.abilityQueued = i;
  }

  poll(): Actions {
    const keys = this.forced.size ? this.forced : this.keys;
    let mx = 0;
    let my = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;

    const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : [];
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        const stick = radialDeadzone(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
        mx += stick.x;
        my += stick.y;
        if (pad.buttons[9]?.pressed) this.pauseQueued = true;
      }
    }

    if (this.touching) {
      mx += this.touchX;
      my += this.touchY;
    }

    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }

    const pauseHeld = keys.has("Escape") || keys.has("KeyP") || this.pauseQueued;
    const pause = pauseHeld && !this.prevPause;
    this.prevPause = pauseHeld;
    this.pauseQueued = false;

    let pick = this.pickQueued;
    this.pickQueued = -1;
    if (keys.has("Digit1")) pick = 0;
    if (keys.has("Digit2")) pick = 1;
    if (keys.has("Digit3")) pick = 2;

    const dodgeHeld = keys.has("Space") || keys.has("ShiftLeft") || keys.has("ShiftRight") || this.dodgeQueued;
    const dodge = dodgeHeld && !this.dodgeHeld;
    this.dodgeHeld = dodgeHeld;
    this.dodgeQueued = false;
    const skillDown = this.skillQueued || keys.has("KeyF");
    const skill = skillDown && !this.skillHeld;
    this.skillHeld = skillDown;
    this.skillQueued = false;

    // Способности: кнопки на экране или Q / E / R.
    let held = -1;
    ABILITY_KEYS.forEach((k, i) => {
      if (k && keys.has(k)) held = i;
    });
    let ability = this.abilityQueued;
    if (ability < 0 && held >= 0 && held !== this.abilityHeld) ability = held;
    this.abilityHeld = held;
    this.abilityQueued = -1;

    return { mx, my, pause, pick, dodge, skill, ability };
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    this.keys.add(e.code);
    // Короткое нажатие могло уйти между кадрами — запоминаем его.
    if (e.code === "Escape" || e.code === "KeyP") this.pauseQueued = true;
    if (e.code === "KeyF") this.skillQueued = true;
    if (e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3") this.pickQueued = Number(e.code.slice(5)) - 1;
    const ab = e.code ? ABILITY_KEYS.indexOf(e.code) : -1;
    if (ab >= 0) this.abilityQueued = ab;
    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") this.dodgeQueued = true;
    if (GAME_CODES.has(e.code)) e.preventDefault();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private clear = () => {
    this.keys.clear();
    this.touching = false;
    this.stickPointer = null;
  };

  private onVis = () => {
    // В YouTube Playables о сворачивании сообщает сам YouTube (onPause), Page Visibility API трогать нельзя.
    if ((globalThis as { ytgame?: unknown }).ytgame) return;
    if (document.hidden) this.clear();
  };

  private onPointerDown = (e: PointerEvent) => {
    const canvas = this.canvas;
    if (!canvas) return;
    // Второй палец не должен перехватывать джойстик, пока первый ведёт героя.
    if (this.stickPointer !== null && this.stickPointer !== e.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();
    // Двойное касание — рывок. 330 мс: стандартное окно двойного касания на телефонах около 300 мс.
    if (!this.stickMoved && now - this.lastTap < 300) this.dodgeQueued = true;
    this.lastTap = now;
    this.stickMoved = false;
    this.stickPointer = e.pointerId;
    this.stickKind = e.pointerType || "touch";
    this.stickOrigin = { x, y };
    this.stickNow = { x, y };
    this.touching = true;
    this.updateStick();
    canvas.setPointerCapture(e.pointerId);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== this.stickPointer || !this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.stickNow = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (Math.hypot(this.stickNow.x - this.stickOrigin.x, this.stickNow.y - this.stickOrigin.y) > 12) {
      this.stickMoved = true;
    }
    this.updateStick();
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId === this.stickPointer) {
      this.stickPointer = null;
      this.touching = false;
      this.touchX = 0;
      this.touchY = 0;
    }
  };

  private updateStick() {
    const max = 56;
    // Палец ушёл дальше края стика — центр подтягивается следом (плавающий стик).
    const fx = this.stickNow.x - this.stickOrigin.x;
    const fy = this.stickNow.y - this.stickOrigin.y;
    const fd = Math.hypot(fx, fy);
    if (fd > max * 1.25) {
      const k = (fd - max * 1.25) / fd;
      this.stickOrigin.x += fx * k;
      this.stickOrigin.y += fy * k;
    }
    const dx = this.stickNow.x - this.stickOrigin.x;
    const dy = this.stickNow.y - this.stickOrigin.y;
    const v = radialDeadzone(dx / max, dy / max, 0.12);
    const m = Math.hypot(v.x, v.y);
    if (m > 1) {
      this.touchX = v.x / m;
      this.touchY = v.y / m;
    } else {
      this.touchX = v.x;
      this.touchY = v.y;
    }
  }
}
