import { AudioSys } from "./audio";
import { Input } from "./input";
import { foldLife } from "./achievements";
import { renderWorld, CAM_SPAN, type Cam } from "./render";
import { clearRun, flushCloud, loadRun, saveRun } from "./save";
import { loadArt } from "./sprites";
import { useGameStore } from "./store";
import type { HudSnapshot, RunStats, WeaponId, WeaponLoadout } from "./types";
import { CONVOY_Y0, CONVOY_Y1 } from "./sim/convoy";
import { BUNKER_B, BUNKER_L, BUNKER_R, BUNKER_T } from "./sim/shared";
import { Sim, unlocksFromRun } from "./world";
import { STAGE_COUNT, stageDef } from "./stages";
import { liveText } from "./copy";
import { lightningAt, weatherAt } from "./weather";
import { ytSendScore } from "./yt";
import { perkMul, tokensFor } from "./perks";
import { THREATS, freshDaily } from "./runmods";

const STEP = 1 / 60;

// Защита от редкого сбоя: в анимациях радиус эллипса иногда на долю пикселя уходит в минус,
// браузер бросает исключение и кадр обрывается. Отрицательный радиус приравниваем к нулю.
(() => {
  if (typeof CanvasRenderingContext2D === "undefined") return;
  const proto = CanvasRenderingContext2D.prototype as CanvasRenderingContext2D & { __safeEllipse?: boolean };
  if (proto.__safeEllipse) return;
  proto.__safeEllipse = true;
  const raw = proto.ellipse;
  proto.ellipse = function (x, y, rx, ry, rot, a0, a1, ccw) {
    raw.call(this, x, y, rx > 0 ? rx : 0, ry > 0 ? ry : 0, rot, a0, a1, ccw);
  };
  const arc = proto.arc;
  proto.arc = function (x, y, r, a0, a1, ccw) {
    arc.call(this, x, y, r > 0 ? r : 0, a0, a1, ccw);
  };
})();
/** Ступени серии убийств (совпадают с надписями в HUD). */
const COMBO_STEPS = [5, 10, 20, 35, 50, 80];
const MAX_FRAME = 0.1;

export class PulsarEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  sim = new Sim();
  input = new Input();
  audio = new AudioSys();
  cam: Cam = { x: 0, y: 0, trauma: 0, zoom: 1 };
  raf = 0;
  last = 0;
  acc = 0;
  hitstop = 0;
  /** Пауза между стоп-кадрами: при частых взрывах игра не должна дёргаться. */
  private hitstopCd = 0;
  hudAcc = 0;
  saveAcc = 0;
  achAcc = 0;
  lastPulse = 0;
  private taught = false;
  running = false;
  mode: "attract" | "play" = "attract";
  starter: WeaponId = "pulse";
  dpr = 1;
  // Автоподстройка резкости: при просадках FPS чуть снижаем разрешение canvas, при запасе возвращаем.
  private dprScale = 1;
  private frameAvg = 1 / 60;
  private tuneT = 0;
  private calmChecks = 0;
  private downgrades = 0;
  ro: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D unavailable");
    this.ctx = ctx;
    this.input.attach(canvas);
    // Телефон: начинаем с чуть меньшей резкости (≈1.6 точки на пиксель вместо 2) — на треть меньше точек
    // на каждый кадр, на глаз почти не видно. Если запас есть, автоподстройка поднимет её сама.
    if (window.matchMedia("(pointer: coarse)").matches) this.dprScale = 0.8;
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    void loadArt();
    this.mode = "attract";
    this.wireProbe();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      // Время кадра бывает чуть раньше прошлой отметки (после долгой паузы): назад мир не крутим —
      // от отрицательного шага скорости зомби улетали в бесконечность и игра зависала намертво.
      let dt = Math.max(0, (now - this.last) / 1000);
      this.last = now;
      // кадр уже запланирован выше; повторный requestAnimationFrame здесь удваивал цепочки кадров на паузе YouTube
      if (this.ytHold) return;
      const tA = performance.now();
      this.tuneQuality(dt);
      if (dt > MAX_FRAME) dt = MAX_FRAME;
      const settings = useGameStore.getState().meta.settings;
      const screen = useGameStore.getState().screen;
      const playing = this.mode === "play" && !this.sim.frozen && (screen === "playing" || screen === "levelup");
      const attract = this.mode === "attract";
      if (playing || attract) {
        try {
          if (this.hitstopCd > 0) this.hitstopCd -= dt;
          if (this.hitstop > 0) this.hitstop -= dt;
          else {
            // Шаг под частоту экрана: на 90/120 Гц (Pixel 7 — 90) мир двигается каждый кадр, а не через раз —
            // иначе при плавной камере зомби и герой подёргиваются. Длинный кадр делим на шаги не длиннее 1/60 с.
            this.acc += dt;
            const steps = Math.min(3, Math.max(1, Math.ceil(this.acc / STEP - 0.05)));
            const h = Math.min(STEP, this.acc / steps);
            for (let i = 0; i < steps; i++) this.tick(h);
            this.acc = 0;
          }
        } catch (err) {
          this.acc = 0;
          this.showCrash(err);
          if (import.meta.env.DEV && !this.loggedLoopError) {
            this.loggedLoopError = true;
            console.error("[engine] tick failed", err);
          }
        }
      }
      // На паузе симуляция стоит, но Esc / P должны её снимать.
      if (this.mode === "play" && screen === "paused" && !useGameStore.getState().achieveOpen && this.input.poll().pause) this.pauseToggle();
      this.followCam(dt, settings.reducedMotion);
      this.stepAtmosphere(now, screen !== "paused" && !this.sim.frozen);
      this.applyGrade();
      if (screen !== "paused") {
        try {
          renderWorld(
            this.ctx,
            this.sim,
            this.cam,
            this.canvas.width / this.dpr,
            this.canvas.height / this.dpr,
            now / 1000,
            settings.reducedMotion,
            this.dpr,
          );
        } catch (err) {
          this.showCrash(err);
        }
      }
      if (this.fpsOn) this.drawFps(dt, tA, performance.now());
    };
    this.raf = requestAnimationFrame(loop);
  }

  ytHold = false;

  /** Счётчик кадров для поиска зависаний: открыть игру с ?fps в адресе. */
  private fpsOn = typeof location !== "undefined" && /[?&]fps\b/.test(location.search);
  private fpsAcc = { n: 0, t: 0, work: 0, worst: 0, workWorst: 0 };
  private fpsShow = { fps: 0, work: 0, worst: 0, workWorst: 0 };
  private hitches: string[] = [];
  private drawFps(dt: number, tA: number, tB: number) {
    const a = this.fpsAcc;
    const work = tB - tA;
    a.n++;
    a.t += dt;
    a.work += work;
    a.worst = Math.max(a.worst, dt * 1000);
    a.workWorst = Math.max(a.workWorst, work);
    if (dt > 0.15) {
      const sim = this.sim;
      const alive = sim.enemies.filter((e) => e.alive).length;
      this.hitches.unshift(`${Math.round(dt * 1000)}мс (код ${Math.round(work)}) ${useGameStore.getState().screen} ${sim.city ? "город" : ""} з:${alive}`);
      this.hitches.length = Math.min(this.hitches.length, 5);
    }
    if (a.t >= 1) {
      this.fpsShow = { fps: a.n / a.t, work: a.work / a.n, worst: a.worst, workWorst: a.workWorst };
      this.fpsAcc = { n: 0, t: 0, work: 0, worst: 0, workWorst: 0 };
    }
    const f = this.fpsShow;
    const lines = [
      `FPS ${f.fps.toFixed(0)}  худший кадр ${f.worst.toFixed(0)}мс`,
      `код ${f.work.toFixed(1)}мс (макс ${f.workWorst.toFixed(0)})  dpr ${this.dpr.toFixed(2)}`,
      ...this.hitches.map((h) => "рывок " + h),
    ];
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fs = Math.round(12 * Math.max(1, this.dpr));
    ctx.font = `${fs}px monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.globalAlpha = 1;
    // Внизу по центру: углы заняты кнопками, а край холста бывает за экраном.
    const bw = fs * 24;
    const bh = (lines.length + 0.5) * fs * 1.25;
    const x0 = (this.canvas.width - bw) / 2;
    const y0 = this.canvas.height * 0.72 - bh;
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(x0, y0, bw, bh);
    ctx.fillStyle = "#7fff7f";
    lines.forEach((l, i) => ctx.fillText(l, x0 + 6, y0 + (i + 1) * fs * 1.25));
    ctx.restore();
  }

  /** Плавающий виртуальный стик под пальцем. */
  private stickFade = 0;
  private drawStick() {
    const inp = this.input;
    const on = inp.touching && inp.stickKind !== "mouse";
    this.stickFade += ((on ? 1 : 0) - this.stickFade) * 0.25;
    if (this.stickFade < 0.02) return;
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const o = inp.stickOrigin;
    const n = inp.stickNow;
    const max = 56;
    let dx = n.x - o.x;
    let dy = n.y - o.y;
    const d = Math.hypot(dx, dy);
    if (d > max) {
      dx *= max / d;
      dy *= max / d;
    }
    ctx.save();
    ctx.globalAlpha = this.stickFade;
    ctx.fillStyle = "rgba(10,8,12,0.35)";
    ctx.strokeStyle = "rgba(255,240,220,0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(o.x, o.y, max + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const g = ctx.createRadialGradient(o.x + dx - 8, o.y + dy - 8, 2, o.x + dx, o.y + dy, 26);
    g.addColorStop(0, "rgba(255,236,200,0.95)");
    g.addColorStop(1, "rgba(255,150,60,0.85)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(o.x + dx, o.y + dy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  setYtHold(on: boolean) {
    this.ytHold = on;
    this.audio.setHeld(on);
    if (on) {
      this.flushSave();
      flushCloud();
      // После возврата игрок увидит меню паузы, а не бой, идущий полным ходом.
      if (useGameStore.getState().screen === "playing") this.pauseToggle();
    }
  }

  private loggedLoopError = false;
  private ambT = 0;
  private lastFlash = 0;

  /** Звуки природы по погоде и времени суток, плюс гром после молнии. */
  private stepAtmosphere(now: number, active: boolean) {
    const sim = this.sim;
    const wx = weatherAt(sim.stageN, sim.stageT);
    const flash = lightningAt(sim.stageN, sim.stageT, wx.storm);
    if (active && flash > 0.5 && this.lastFlash <= 0.5) this.audio.thunder(0.35 + Math.random() * 1.1);
    this.lastFlash = flash;
    if (now - this.ambT < 100) return;
    this.ambT = now;
    this.audio.setAmbience(sim.light, wx.rain, wx.fog, wx.wind, wx.storm, active);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.flushSave();
    this.stop();
    this.input.detach();
    this.audio.stopMusic();
    this.ro?.disconnect();
    if (import.meta.env.DEV) delete window.__controlsTest;
  }

  startRun(fresh = false) {
    if (fresh) clearRun();
    this.starter = "pulse";
    this.mode = "play";
    this.audio.unlock();
    this.audio.startMusic();
    const metaNow = useGameStore.getState().meta;
    const saved = fresh ? null : loadRun();
    // Угроза: у сохранённого забега — своя, у нового — выбранная в меню.
    // Сложность одна: «Угроза» больше не выбирается и не растёт.
    this.sim.threat = 0;
    this.sim.kit = saved ? null : metaNow.kit;
    this.sim.perks = { ...metaNow.perks };
    this.sim.perkReach = perkMul(metaNow.perks).reach;
    this.sim.reset({ starter: "pulse", attract: false, mobile: this.isMobile() });
    this.sim.perks = { ...metaNow.perks };
    this.sim.perkReach = perkMul(metaNow.perks).reach;
    this.sim.setupHero(0);
    this.sim.savePulse = 0;
    this.lastPulse = 0;
    if (saved) {
      this.sim.restore(saved);
      this.sim.banner = stageDef(this.sim.stageN).name.ru;
      this.sim.bannerT = 2.6;
      this.sim.checkpoint = saved;
      this.sim.savePulse = 1;
      this.lastPulse = 1;
    } else {
      this.sim.checkpoint = null;
      this.sim.stampRound();
      this.sim.banner = stageDef(this.sim.stageN).name.ru;
      this.sim.bannerT = 2.6;
    }
    this.taught = !!saved && (saved.stageN > 1 || saved.time > 2);
    this.bankKills = this.sim.player.kills;
    this.bankStage = this.sim.stageN;
    this.bankBosses = this.sim.bossKills;
    this.attemptKills = this.sim.player.kills;
    this.snapDaily();
    this.cam.x = this.sim.player.x;
    this.cam.y = this.sim.player.y;
    this.cam.trauma = 0;
    this.camInit = false;
    const store = useGameStore.getState();
    const cards = this.sim.offers.get(0);
    store.setHint(false);
    store.setRun(null);
    if (cards?.length) {
      store.setCards(cards);
      store.setScreen("levelup");
    } else {
      store.setCards([]);
      store.setScreen("playing");
    }
    this.pushHud();
    this.flushSave();
  }

  /** Жетоны с последнего начисления: убийства, новые уровни, боссы. */
  private bankKills = 0;
  private bankStage = 1;
  private bankBosses = 0;
  /** Убийства на старте попытки: в общий счёт за всё время идёт только прирост. */
  private attemptKills = 0;
  private comboTier = -1;
  private beatT = 0;

  private bankTokens(cleared = false) {
    if (this.mode !== "play" || this.sim.attract) return 0;
    const kills = Math.max(0, this.sim.player.kills - this.bankKills);
    const stages = Math.max(0, this.sim.stageN - this.bankStage);
    const bosses = Math.max(0, this.sim.bossKills - this.bankBosses);
    this.bankKills = this.sim.player.kills;
    this.bankStage = this.sim.stageN;
    this.bankBosses = this.sim.bossKills;
    const gain = Math.round(tokensFor(kills, stages, bosses, cleared) * this.sim.runMul().tokens);
    if (gain <= 0) return 0;
    const store = useGameStore.getState();
    const meta = store.meta;
    store.setMeta({ ...meta, tokens: meta.tokens + gain, tokensEarned: meta.tokensEarned + gain });
    return gain;
  }

  /** Снимок счётчиков: прогресс ежедневных заданий считается от него. */
  private dl = { kills: 0, bosses: 0, stage: 1, skill: 0, prize: 0, mod: null as string | null };

  private snapDaily() {
    const s = this.sim;
    this.dl = { kills: s.player.kills, bosses: s.bossKills, stage: s.stageN, skill: s.skillShots, prize: s.prizeKills, mod: s.mod };
  }

  /** Ежедневные задания: прибавляем прогресс и сообщаем о выполненных. */
  private trackDaily() {
    if (this.mode !== "play" || this.sim.attract) return;
    const s = this.sim;
    const d = this.dl;
    const stages = Math.max(0, s.stageN - d.stage);
    const add: Record<string, number> = {
      kills: Math.max(0, s.player.kills - d.kills),
      bosses: Math.max(0, s.bossKills - d.bosses),
      stages,
      skill: Math.max(0, s.skillShots - d.skill),
      prize: Math.max(0, s.prizeKills - d.prize),
      mods: stages > 0 && d.mod ? 1 : 0,
    };
    const combo = s.player.combo;
    const store = useGameStore.getState();
    const meta = store.meta;
    const daily = freshDaily(meta.daily, meta.threatMax);
    let changed = daily !== meta.daily;
    const done: string[] = [];
    const tasks = daily.tasks.map((t) => {
      const before = t.prog;
      const prog = Math.min(t.goal, t.kind === "combo" ? Math.max(t.prog, combo) : t.prog + (add[t.kind] ?? 0));
      if (prog !== before) {
        changed = true;
        if (prog >= t.goal && before < t.goal) done.push("task:" + t.kind);
      }
      return prog === before ? t : { ...t, prog };
    });
    this.snapDaily();
    if (!changed) return;
    store.setMeta({ ...meta, daily: { ...daily, tasks } });
    if (done.length) {
      store.pushToasts(done);
      this.audio.uiBuy();
    }
  }

  backToMenu() {
    this.flushSave();
    this.mode = "attract";
    this.audio.setBoss(false);
    this.audio.intensity = 0;
    this.sim.perks = {};
    this.sim.perkReach = 1;
    this.sim.reset({ starter: "pulse", attract: true, mobile: this.isMobile() });
    this.camInit = false;
    useGameStore.getState().setScreen("menu");
    useGameStore.getState().setRun(null);
    useGameStore.getState().setCards([]);
  }

  pauseToggle() {
    const store = useGameStore.getState();
    if (this.mode !== "play") return;
    if (store.screen === "playing") {
      this.flushSave();
      flushCloud();
      store.setScreen("paused");
    } else if (store.screen === "paused") {
      store.setAchieve(false);
      store.setScreen("playing");
    }
  }

  pick(i: number, slot = this.sim.viewSlot) {
    const store = useGameStore.getState();
    const own = slot === this.sim.viewSlot;
    if (!this.sim.offers.has(slot)) {
      if (own && store.screen === "levelup") {
        store.setCards([]);
        store.setScreen("playing");
      }
      return;
    }
    const card = own ? store.cards[i] : this.sim.offers.get(slot)?.[i];
    if (!card) return;
    this.audio.select();
    this.sim.applyCard(card, slot);
    if (own) {
      store.setCards([]);
      store.setScreen("playing");
    }
    this.pushHud();
  }

  skill() {
    this.input.queueSkill();
  }

  ability(i: number) {
    this.input.queueAbility(i);
  }

  /** Взять в руки оружие из запаса (нажатие в HUD). */
  switchGun(id: WeaponId) {
    this.sim.switchGun(id);
    this.audio.pickup();
    this.pushHud();
  }

  private closeOffer() {
    const st = useGameStore.getState();
    if (st.screen === "levelup") {
      st.setCards([]);
      st.setScreen("playing");
    }
  }

  private playSfx(name: string, vol = 0.55, big = false) {
    if (name === "zgroan") this.audio.zGroan(vol, big);
    else if (name === "zhurt") this.audio.zHurt(vol);
    else if (name === "zdie") this.audio.zDie(vol, big);
    else if (name === "zbite") this.audio.zBite(vol);
    else if (name === "shot") this.audio.shot("auto");
    else if (name === "hit") this.audio.hit();
    else if (name === "explode") this.audio.explode(true);
    else if (name === "nade") this.audio.nade();
    else if (name === "launch") this.audio.launch();
    else if (name === "toss") this.audio.toss();
    else if (name === "pickup") this.audio.pickup();
    else if (name === "levelup") this.audio.levelup();
    else if (name === "hurt") this.audio.hurt(big);
    else if (name === "ape") this.audio.apeYell();
    else if (name === "rocket") this.audio.rocket();
    else if (name === "dash") this.audio.dash();
    else if (name === "dodge") this.audio.dodge();
    else if (name === "stagger") this.audio.stagger();
    else if (name === "boing") this.audio.boing();
    else if (name === "slip") this.audio.slip();
    else if (name === "sneeze") this.audio.sneeze();
    else if (name === "preSneeze") this.audio.preSneeze();
    else if (name === "alarm") this.audio.alarm();
    else if (name === "apeComing") this.audio.apeComing();
    else if (name === "wind") this.audio.wind();
  }

  applySettings() {
    const s = useGameStore.getState().meta.settings;
    this.audio.setVolumes({ master: s.master, music: s.music, sfx: s.sfx });
  }

  /** Вертолёт и машина: громкость по расстоянию до героя, обороты — по стадии сцены. */
  /**
   * Если игра упала с ошибкой, показываем её внизу экрана один раз — чтобы по скриншоту найти причину.
   * Сама игра при этом не закрывается.
   */
  private crashShown = false;
  private showCrash(err: unknown) {
    if (this.crashShown || typeof document === "undefined") return;
    this.crashShown = true;
    const e = err as Error;
    const where = (e?.stack ?? "").split("\n").slice(1, 3).map((l) => l.trim()).join(" · ");
    const box = document.createElement("div");
    box.textContent = `Ошибка игры (пришлите скриншот): ${e?.message ?? String(err)} · уровень ${this.sim.stageN} · ${where}`;
    box.style.cssText =
      "position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;padding:8px 10px;border-radius:10px;background:rgba(120,0,0,.88);color:#fff;font:12px/1.35 monospace;word-break:break-all;pointer-events:auto";
    box.onclick = () => box.remove();
    document.body.appendChild(box);
  }

  private vehicleSound(on: boolean) {
    const sim = this.sim;
    const p = sim.player;
    const h = sim.heli;
    if (on && h) {
      const d = Math.hypot(h.x - p.x, h.y - p.y);
      const near = Math.max(0, 1 - d / 1300);
      const spin = h.stage === "walk" || h.stage === "board" || h.stage === "off" ? 0.35 : 1;
      this.audio.setHeli(Math.max(near, h.stage === "away" || h.stage === "up" || h.stage === "board" || h.stage === "walk" ? 0.5 : 0) * (h.stage === "away" ? Math.max(0, 1 - h.t / 1.7) : 1), spin);
    } else this.audio.setHeli(0, 0);
    const ride = sim.arrival;
    const car = sim.tunnelCar;
    if (on && ride && car) {
      const moving = ride.stage === "drive" || ride.stage === "depart";
      const idle = ride.stage === "sit" || ride.stage === "stop" || ride.stage === "approach";
      const lvl = moving ? 0.55 + Math.min(0.45, ride.v / 600) : idle ? 0.3 : 0;
      this.audio.setCar(lvl, moving ? Math.min(1, ride.v / 340) : 0);
    } else if (on && sim.convoy && car) {
      const v = sim.convoy.dead > 0 ? 0 : sim.convoy.v;
      const near = Math.max(0, 1 - Math.hypot(car.x - p.x, car.y - p.y) / 900);
      this.audio.setCar(sim.convoy.dead > 0 ? 0 : (0.22 + Math.min(0.25, v / 140)) * near, Math.min(1, v / 120));
    } else this.audio.setCar(0, 0);
  }

  /** Состояние машины для HUD: округляем, чтобы панель не перерисовывалась каждый кадр. */
  private carKey = "";
  private carHud: HudSnapshot["car"] = null;
  private stableCar(): HudSnapshot["car"] {
    const cv = this.sim.convoy;
    const car = this.sim.tunnelCar;
    if (!cv || !car) {
      this.carKey = "";
      this.carHud = null;
      return null;
    }
    const hp = Math.max(0, Math.ceil(cv.hp));
    const prog = Math.round(Math.max(0, Math.min(1, (CONVOY_Y0 - car.y) / (CONVOY_Y0 - CONVOY_Y1))) * 100) / 100;
    const key = `${hp}:${prog}:${cv.wait}`;
    if (key !== this.carKey) {
      this.carKey = key;
      this.carHud = { hp, max: cv.max, prog, wait: cv.wait };
    }
    return this.carHud;
  }

  private tick(dt: number) {
    const store = useGameStore.getState();
    // Огнемёт ревёт, пока горит струя (на паузе и в меню — тишина).
    this.audio.setFlame(store.screen === "playing" && this.sim.flameT > 0 ? 1 : 0);
    this.vehicleSound(store.screen === "playing");
    const actions = this.input.poll();
    if (this.mode === "play" && store.screen === "playing" && actions.pause) {
      this.pauseToggle();
      return;
    }
    if (store.screen === "paused" && actions.pause) {
      this.pauseToggle();
      return;
    }
    if (store.screen === "levelup" && actions.pick >= 0) {
      this.pick(actions.pick);
      return;
    }
    if (store.screen !== "playing") actions.ability = -1;
    const events = this.sim.step(dt, actions);
    if (this.sim.styleStop > 0) {
      if (!store.meta.settings.reducedMotion) this.stopFrame(this.sim.styleStop);
      this.sim.styleStop = 0;
    }
    for (const ev of events) {
      if (ev.type === "find") {
        // В журнал находок (меню → Опции → Журнал).
        const m = useGameStore.getState().meta;
        if (!(m.finds ?? []).includes(ev.id)) useGameStore.getState().setMeta({ ...m, finds: [...(m.finds ?? []), ev.id] });
        continue;
      }
      if (ev.type === "sfx") {
        if (ev.name === "shot") this.audio.shot(ev.gun);
        if (ev.name === "hit") this.audio.hit();
        if (ev.name === "explode") {
          this.audio.explode(true);
          this.stopFrame(0.05);
        }
        if (ev.name === "nade") {
          this.audio.nade();
          this.stopFrame(0.04);
        }
        if (ev.name === "pickup") this.audio.pickup();
        if (ev.name === "levelup") this.audio.levelup();
        if (ev.name === "hurt") this.audio.hurt(!!ev.big);
        if (ev.name === "boss") this.audio.bossCry(ev.cry);
        if (ev.name === "ape") this.audio.apeYell();
        if (ev.name === "rocket") this.audio.rocket();
        if (ev.name === "launch") this.audio.launch();
        if (ev.name === "toss") this.audio.toss();
        if (ev.name === "zap") this.audio.zap();
        if (ev.name === "spit") this.audio.spit();
        if (ev.name === "pulse") this.audio.pulseWave();
        if (ev.name === "ring") this.audio.launch();
        if (ev.name === "slam") this.audio.slam();
        if (ev.name === "dash") this.audio.dash();
        if (ev.name === "dodge") this.audio.dodge();
        if (ev.name === "stagger") this.audio.stagger();
        if (ev.name === "boing") this.audio.boing();
        if (ev.name === "slip") this.audio.slip();
        if (ev.name === "sneeze") this.audio.sneeze();
        if (ev.name === "preSneeze") this.audio.preSneeze();
        if (ev.name === "alarm") this.audio.alarm();
        if (ev.name === "apeComing") this.audio.apeComing();
        if (ev.name === "wind") this.audio.wind();
        if (ev.name === "meow") this.audio.meow();
        if (ev.name === "giggle") this.audio.giggle(!!ev.big);
        if (ev.name === "pant") this.audio.pant();
        if (ev.name === "dirt") this.audio.dirt();
        if (ev.name === "whoosh") this.audio.whoosh();
        if (ev.name === "heal") this.audio.heal();
        if (ev.name === "victory") this.audio.victory();
        if (ev.name === "flap") this.audio.flap();
        if (ev.name === "door") this.audio.door();
        if (ev.name === "engine") this.audio.engineStart();
        if (ev.name === "recharge") this.audio.recharge();
        if (ev.name === "zgroan") this.audio.zGroan(ev.vol, ev.big);
        if (ev.name === "zhurt") this.audio.zHurt(ev.vol);
        if (ev.name === "zdie") this.audio.zDie(ev.vol, ev.big);
        if (ev.name === "zbite") this.audio.zBite(ev.vol);
      } else if (ev.type === "levelup") {
        this.pushHud();
        store.setCards(ev.cards);
        store.setScreen("levelup");
        this.audio.levelup();
      } else if (ev.type === "offerEnd") {
        if (ev.slot === this.sim.viewSlot) this.closeOffer();
      } else if (ev.type === "feat") {
        this.note({
          bosses: ev.name === "boss" ? 1 : 0,
          apes: ev.name === "ape" ? 1 : 0,
          zones: ev.name === "zone" ? 1 : 0,
        });
      } else if (ev.type === "gameover") {
        this.note({ bankKills: true, cleared: ev.stats.cleared });
        this.trackDaily();
        const earned = this.bankTokens(ev.stats.cleared);
        const recMeta = useGameStore.getState().meta;
        const threat = this.sim.threat;
        const recs = recMeta.records.map((r) => ({ ...r }));
        const rec = recs[threat]!;
        const broke: NonNullable<RunStats["records"]> = [];
        const sc = Math.floor(ev.stats.score);
        if (sc > rec.score && sc > 0) { rec.score = sc; broke.push("score"); }
        if (ev.stats.wave > rec.stage) { rec.stage = ev.stats.wave; if (rec.stage > 1) broke.push("stage"); }
        if (ev.stats.combo > rec.combo) { rec.combo = ev.stats.combo; if (rec.combo >= 10) broke.push("combo"); }
        const runKills = Math.max(0, ev.stats.kills - this.attemptKills);
        if (runKills > rec.kills) rec.kills = runKills;
        if (ev.stats.cleared && (rec.winTime === 0 || ev.stats.time < rec.winTime)) { rec.winTime = ev.stats.time; broke.push("winTime"); }
        const threatUp = false; // одна сложность — новых «угроз» не открывается
        store.setMeta({ ...recMeta, records: recs, threatMax: 0, threat: 0 });
        const meta = useGameStore.getState().meta;
        const unlocked = unlocksFromRun(ev.stats.time, ev.stats.kills).filter((id) => !meta.unlocked.includes(id));
        const newBest = ev.stats.score > 0 && ev.stats.score > meta.bestScore;
        const metaNow = useGameStore.getState().meta;
        const next = {
          ...metaNow,
          bestTime: Math.max(meta.bestTime, ev.stats.time),
          bestScore: Math.max(meta.bestScore, Math.floor(ev.stats.score)),
          bestKills: Math.max(meta.bestKills, ev.stats.kills),
          unlocked: [...meta.unlocked, ...unlocked],
          runs: [{ score: ev.stats.score, time: ev.stats.time, kills: ev.stats.kills, at: Date.now() }, ...meta.runs].slice(0, 8),
        };
        store.setMeta(next);
        if (next.bestScore > meta.bestScore) ytSendScore(next.bestScore);
        store.setRun({ ...ev.stats, newBest, unlocked, tokens: earned, threat, records: broke, threatUp });
        if (ev.stats.cleared) {
          clearRun();
          this.sim.checkpoint = null;
          this.lastPulse = this.sim.savePulse;
        }
        store.setScreen("gameover");
        this.audio.explode(true);
        this.audio.setBoss(false);
      }
    }
    if (this.mode === "play") {
      this.audio.setIntensity(this.sim.aliveN / 26 + this.sim.player.combo / 40);
      const pl = this.sim.player;
      const ratio = pl.maxHp > 0 ? pl.hp / pl.maxHp : 1;
      this.beatT -= dt;
      if (pl.alive && !pl.dying && ratio < 0.3 && this.beatT <= 0) {
        this.audio.heartbeat(1 + (0.3 - ratio) * 2);
        this.beatT = ratio < 0.15 ? 0.62 : 0.9;
      }
      const c = this.sim.player.combo;
      let tier = -1;
      for (let i = 0; i < COMBO_STEPS.length; i++) if (c >= COMBO_STEPS[i]!) tier = i;
      if (tier > this.comboTier) this.audio.comboUp(tier);
      this.comboTier = tier;
    }
    if (this.mode === "play" && this.sim.stageN > this.bankStage) {
      const gain = this.bankTokens();
      if (gain > 0) useGameStore.getState().pushReward(gain);
    }
    const screenNow = useGameStore.getState().screen;
    this.audio.setBoss(this.mode === "play" && screenNow !== "gameover" && (this.sim.phase === "warn" || this.sim.phase === "boss"));
    this.persist(dt);
    this.achAcc += dt;
    if (this.achAcc > 0.45 && this.mode === "play" && useGameStore.getState().screen === "playing") {
      this.achAcc = 0;
      this.note({});
      this.trackDaily();
    }
    this.hudAcc += dt;
    if (this.hudAcc > 0.08 && this.mode === "play") {
      this.hudAcc = 0;
      this.pushHud();
    }
  }

  private note(extra: { bosses?: number; apes?: number; zones?: number; bankKills?: boolean; cleared?: boolean }) {
    if (this.mode !== "play" || this.sim.attract) return;
    const store = useGameStore.getState();
    const folded = foldLife(
      store.meta,
      { kills: Math.max(0, this.sim.player.kills - this.attemptKills), stage: this.sim.stageN, level: this.sim.player.level, guns: this.sim.weapons.length },
      extra,
    );
    if (!folded) return;
    store.setMeta(folded.meta);
    if (folded.fresh.length) {
      store.pushToasts(folded.fresh);
      this.audio.pickup();
    }
  }

  private persist(_dt: number) {
    this.flushSave();
  }

  flushSave() {
    try {
      if (this.mode !== "play" || this.sim.attract) return;
      if (this.sim.savePulse === this.lastPulse) return;
      const snap = this.sim.checkpoint;
      if (!snap) return;
      this.lastPulse = this.sim.savePulse;
      saveRun(snap);
    } catch {
      /* keep playing */
    }
  }

  private ownBody() {
    if (this.sim.coop && this.sim.viewSlot > 0) {
      return this.sim.allies.find((a) => a.slot === this.sim.viewSlot) ?? this.sim.player;
    }
    return this.sim.player;
  }

  private focus() {
    const own = this.ownBody();
    if (!this.sim.coop || own.alive || own.dying) return own;
    const crew = [this.sim.player, ...this.sim.allies.filter((a) => a.connected)];
    const live = crew.filter((b) => b !== own && b.alive && !b.dying);
    return live[0] ?? own;
  }

  // Оружие и способности для интерфейса: тот же массив, пока ничего не поменялось, —
  // тогда эти части интерфейса не перерисовываются (на телефоне это заметно).
  private hudWeapons: WeaponLoadout[] = [];
  private hudWeaponsKey = "";
  private hudAbil: { cd: number; max: number; n?: number }[] = [];
  private hudAbilKey = "";

  private stableWeapons(): WeaponLoadout[] {
    const list = this.sim.loadout();
    const key = list.map((w) => `${w.id}:${w.level}:${w.ammo ?? ""}:${w.mag ?? ""}:${w.stow ? 1 : 0}`).join("|");
    if (key !== this.hudWeaponsKey) {
      this.hudWeaponsKey = key;
      this.hudWeapons = list;
    }
    return this.hudWeapons;
  }

  private stableAbil(): { cd: number; max: number; n?: number }[] {
    // Перезарядка с точностью до 0.1 с — кольцу на кнопке этого хватает.
    const list = [0, 1, 2].map((i) => ({ cd: Math.ceil((this.sim.abilCd[i] ?? 0) * 10) / 10, max: Math.round(this.sim.abilityMax(i) * 10) / 10, ...(i === 1 && this.sim.salvoT > 0 ? { n: this.sim.salvoLeft } : {}) }));
    const key = list.map((a) => `${a.cd}:${a.max}:${a.n ?? ""}`).join("|");
    if (key !== this.hudAbilKey) {
      this.hudAbilKey = key;
      this.hudAbil = list;
    }
    return this.hudAbil;
  }

  private pushHud() {
    const slot = this.sim.coop ? this.sim.viewSlot : 0;
    const p = this.ownBody();
    const meta = this.sim.player;
    const mine = "xp" in p && p !== meta ? p : null;
    const level = mine ? mine.level : meta.level;
    let bossHp = 0;
    let bossMax = 0;
    for (const e of this.sim.enemies) {
      if (e.alive && e.boss) {
        bossHp += Math.max(0, e.hp);
        bossMax += e.maxHp;
      }
    }
    if (!this.taught && Math.hypot(this.sim.player.vx, this.sim.player.vy) > 36) this.taught = true;
    const phase = this.sim.phase;
    const ghost = this.sim.coop && !p.alive && !p.dying;
    const lang = useGameStore.getState().meta.settings.lang;
    this.sim.lang = lang;
    useGameStore.getState().setHud({
      hp: p.hp,
      maxHp: p.maxHp,
      xp: mine ? mine.xp : meta.xp,
      xpNext: this.sim.xpNext(level),
      level,
      time: meta.time,
      kills: meta.kills,
      combo: meta.combo,
      comboT: Math.max(0, meta.comboT),
      mod: this.sim.mod,
      threat: this.sim.threat,
      score: meta.score | 0,
      weapons: this.stableWeapons(),
      bossName: liveText(this.sim.bossName, lang),
      wave: this.sim.wave,
      stage: this.sim.stageN,
      stageName: stageDef(this.sim.stageN).name[lang],
      rule: "",
      bossNo: this.sim.bossNo,
      banner: this.sim.bannerT > 0 ? liveText(this.sim.banner, lang) : null,
      phase,
      rest: this.sim.restT,
      wavesTotal: STAGE_COUNT,
      skillCd: this.sim.skillCd[slot] ?? 0,
      abil: this.stableAbil(),
      skillMax: this.sim.skillMax(slot),
      skillLeft: this.sim.skillLeft[slot] ?? 0,
      ghost,
      bossHp,
      bossMax,
      left: this.sim.waveBudget > 0 && phase === "wave" ? Math.max(0, this.sim.waveBudget - this.sim.waveSpawned + this.sim.enemies.filter((e) => e.alive && e.bits !== 1).length) : 0,
      goal: liveText(this.sim.objectiveText(), lang) ?? "",
      car: this.stableCar(),
      nudge: !this.taught && this.sim.stageN <= 1 && this.mode === "play" && phase === "wave",
      pending: this.sim.offers.size > 0 && this.sim.offers.has(slot),
      grade: this.sim.gradeT > 0 ? this.sim.gradeShow : null,
      finale: this.sim.finaleT >= 0 ? this.sim.finaleT : null,
      line: this.sim.line ? { who: this.sim.line.who, text: lang === "ru" ? this.sim.line.ru : this.sim.line.en, icon: this.sim.line.icon, id: this.sim.line.id } : null,
    });
  }

  // Плавная камера: догоняет героя с упреждением по направлению бега, трясётся от взрывов и попаданий.
  private camInit = false;
  private lookX = 0;
  private lookY = 0;
  private shakeT = 0;
  shakeX = 0;
  shakeY = 0;

  /** Стоп-кадр для «удара», но не чаще раза в полсекунды. */
  private stopFrame(d: number) {
    if (this.hitstopCd > 0) return;
    this.hitstop = Math.max(this.hitstop, d);
    this.hitstopCd = 0.5;
  }

  /**
   * «Сочная» картинка, как на обложке: насыщеннее и контрастнее. Делает это видеокарта при выводе холста
   * (CSS-фильтр), а не пересчёт каждого пикселя в игре. Меняется, только когда сменилось место.
   */
  private gradeKey = "";
  private lightEl: HTMLDivElement | null = null;
  private applyGrade() {
    const s = this.sim;
    const where = s.tunnel ? "tunnel" : s.street ? "city" : s.indoors ? "bunker" : s.biome === "day" ? "field" : "night";
    const key = this.mode === "play" ? where : "menu";
    if (key === this.gradeKey) return;
    this.gradeKey = key;
    const F: Record<string, string> = {
      city: "saturate(1.38) contrast(1.1) brightness(1.03)",
      field: "saturate(1.42) contrast(1.09) brightness(1.04)",
      tunnel: "saturate(1.28) contrast(1.12)",
      bunker: "saturate(1.28) contrast(1.1)",
      night: "saturate(1.22) contrast(1.12)",
      menu: "saturate(1.3) contrast(1.08)",
    };
    // Свет поверх (режим «мягкий свет»): тёплое закатное сверху, прохладная тень снизу — как на обложке.
    const L: Record<string, string> = {
      city: "linear-gradient(180deg, rgba(255,170,80,0.55) 0%, rgba(255,140,70,0.25) 45%, rgba(40,80,170,0.35) 100%)",
      field: "linear-gradient(180deg, rgba(255,190,90,0.6) 0%, rgba(255,160,80,0.25) 50%, rgba(30,90,160,0.3) 100%)",
      tunnel: "radial-gradient(ellipse at 50% 40%, rgba(255,150,60,0.45) 0%, rgba(255,120,40,0.15) 45%, rgba(20,30,80,0.45) 100%)",
      bunker: "radial-gradient(ellipse at 50% 45%, rgba(255,200,120,0.4) 0%, rgba(40,60,120,0.35) 100%)",
      night: "linear-gradient(180deg, rgba(90,120,255,0.35) 0%, rgba(255,150,80,0.15) 60%, rgba(20,30,90,0.4) 100%)",
      menu: "",
    };
    this.canvas.style.filter = F[key] ?? "";
    if (!this.lightEl) this.lightEl = this.canvas.parentElement?.querySelector<HTMLDivElement>("[data-light]") ?? null;
    if (this.lightEl) this.lightEl.style.background = L[key] ?? "";
  }

  private followCam(dt: number, reduced: boolean) {
    const p = this.focus();
    const short = Math.min(this.canvas.width, this.canvas.height) / this.dpr;
    const phone = this.canvas.height > this.canvas.width * 1.3;
    // В игре камера чуть дальше (+5% обзора).
    const span = (this.sim.tunnel ? 400 : this.sim.ship ? 420 : CAM_SPAN) * (phone && this.mode === "play" ? 0.86 : 1) * (this.mode === "play" ? 1.05 : 1);
    const wantZoom = Math.max(1, short) / span;
    // Лёгкий «удар» зоомом при взрывах и убийстве босса.
    const punch = reduced ? 0 : Math.min(0.06, this.sim.punch * 0.05);
    this.cam.zoom = wantZoom * (1 + punch);
    const viewH = this.canvas.height / this.dpr / Math.max(0.05, this.cam.zoom);
    const vx = "vx" in p ? p.vx : 0;
    const vy = "vy" in p ? p.vy : 0;
    const lead = this.mode === "play" && !reduced ? 0.22 : 0;
    const tlx = Math.max(-90, Math.min(90, vx * lead));
    const tly = Math.max(-70, Math.min(70, vy * lead));
    const k = 1 - Math.exp(-dt * 3.2);
    this.lookX += (tlx - this.lookX) * k;
    this.lookY += (tly - this.lookY) * k;
    const hold = this.sim.camHold;
    let tx = hold ? hold.x : p.x + this.lookX;
    let ty = hold ? hold.y + viewH * (this.isMobile() ? 0.1 : 0.03) : p.y + viewH * (this.isMobile() ? 0.1 : 0.03) + this.lookY;
    // В бункере камера не уходит за стены: иначе пол-экрана — чёрная пустота за картой.
    const sm = this.sim;
    if (sm.indoors && !sm.street && !sm.tunnel && !sm.ship && !hold && !sm.arrival) {
      const hw = this.canvas.width / this.dpr / Math.max(0.05, this.cam.zoom) / 2;
      const hh = viewH / 2;
      const x0 = BUNKER_L - 40 + hw;
      const x1 = BUNKER_R + 40 - hw;
      const y0 = BUNKER_T - 90 + hh;
      const y1 = BUNKER_B + 100 - hh;
      tx = x0 < x1 ? Math.max(x0, Math.min(x1, tx)) : (BUNKER_L + BUNKER_R) / 2;
      ty = y0 < y1 ? Math.max(y0, Math.min(y1, ty)) : (BUNKER_T + BUNKER_B) / 2;
    }
    const far = Math.hypot(tx - this.cam.x, ty - this.cam.y);
    if (!this.camInit || (far > 420 && !hold) || this.sim.heli || this.sim.arrival) {
      this.cam.x = tx;
      this.cam.y = ty;
      this.camInit = true;
    } else {
      const f = 1 - Math.exp(-dt * 9);
      this.cam.x += (tx - this.cam.x) * f;
      this.cam.y += (ty - this.cam.y) * f;
    }
    // Что сейчас видно на экране (мир): плеваться можно только оттуда, где тебя видно.
    const z = Math.max(0.05, this.cam.zoom);
    this.sim.view = { x: this.cam.x, y: this.cam.y, hw: this.canvas.width / this.dpr / z / 2, hh: this.canvas.height / this.dpr / z / 2 };
    // Тряска: шум из нескольких синусов, сила — из настроек.
    const setting = useGameStore.getState().meta.settings.shake ?? 0.7;
    const amt = reduced || this.mode !== "play" ? 0 : Math.min(5, this.sim.shake) * setting;
    this.shakeT += dt;
    const s = this.shakeT;
    const mag = Math.pow(amt / 5, 1.5) * 9;
    this.shakeX = (Math.sin(s * 71.3) * 0.6 + Math.sin(s * 113.7 + 1.3) * 0.4) * mag;
    this.shakeY = (Math.sin(s * 83.1 + 2.1) * 0.6 + Math.sin(s * 127.9 + 0.7) * 0.4) * mag;
    this.cam.trauma = amt;
    this.sim.viewBottom = this.cam.y + viewH / 2;
    this.cam.x += this.shakeX;
    this.cam.y += this.shakeY;
  }

  /** Снимает тряску после кадра, чтобы она не накапливалась в позиции камеры. */
  private settleCam() {
    this.cam.x -= this.shakeX;
    this.cam.y -= this.shakeY;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  private tuneQuality(rawDt: number) {
    // Паузы, переключение вкладок и долгие кадры в среднее не берём.
    if (rawDt <= 0 || rawDt > MAX_FRAME) return;
    if (useGameStore.getState().screen === "paused") return;
    this.frameAvg += (rawDt - this.frameAvg) * 0.05;
    this.tuneT += rawDt;
    if (this.tuneT < 1.5) return;
    this.tuneT = 0;
    if (this.frameAvg > 0.021 && this.dprScale > 0.55) {
      // Меньше ~48 кадров/с: снижаем разрешение (на слабом телефоне — до 55%, иначе поле и бункер еле идут).
      this.dprScale = Math.max(0.55, this.dprScale - 0.1);
      this.downgrades += 1;
      this.calmChecks = 0;
      this.frameAvg = 1 / 60;
      this.resize();
    } else if (this.frameAvg < 0.0175 && this.dprScale < 1 && this.downgrades < 3) {
      // Долго держим запас: аккуратно возвращаем резкость (не больше трёх раз за сессию, чтобы не прыгало).
      this.calmChecks += 1;
      if (this.calmChecks >= 5) {
        this.calmChecks = 0;
        this.dprScale = Math.min(1, this.dprScale + 0.05);
        this.resize();
      }
    } else {
      this.calmChecks = 0;
    }
  }

  private resize() {
    const parent = this.canvas.parentElement ?? this.canvas;
    const rect = parent.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1) * this.dprScale;
    const w = Math.max(1, Math.floor(rect.width * this.dpr));
    const h = Math.max(1, Math.floor(rect.height * this.dpr));
    if (Math.abs(this.canvas.width - w) > 3 || Math.abs(this.canvas.height - h) > 3) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const cssW = this.canvas.width / this.dpr;
    const cssH = this.canvas.height / this.dpr;
    this.cam.zoom = Math.max(1, Math.min(cssW, cssH)) / CAM_SPAN;
    this.cam.trauma = 0;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  // Телефон или нет — проверяем не чаще раза в секунду (камера спрашивает каждый кадр, а matchMedia не бесплатен).
  private mobileAt = -1e9;
  private mobileVal = false;
  private isMobile() {
    const now = performance.now();
    if (now - this.mobileAt > 1000) {
      this.mobileAt = now;
      this.mobileVal = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 720;
    }
    return this.mobileVal;
  }

  private wireProbe() {
    if (import.meta.env.DEV || import.meta.env.VITE_PROBE) Object.assign(window as object, { __engine: this, __store: useGameStore });
    window.__controlsTest = {
      getYaw: () => this.sim.player.facing,
      getSpeed: () => Math.hypot(this.sim.player.vx, this.sim.player.vy),
      getX: () => this.sim.player.x,
      getY: () => this.sim.player.y,
      setKeys: (codes: string[]) => this.input.setKeys(codes),
      setSteer: (v: number) => this.input.setKeys(v > 0.1 ? ["KeyA"] : v < -0.1 ? ["KeyD"] : []),
    };
  }
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getX: () => number;
      getY: () => number;
      setKeys: (codes: string[]) => void;
      setSteer: (v: number) => void;
    };
  }
}
