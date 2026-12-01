import { AudioSys } from "./audio";
import { Input } from "./input";
import { foldLife } from "./achievements";
import { renderWorld, CAM_SPAN, type Cam } from "./render";
import { clearRun, loadRun, saveRun } from "./save";
import { loadArt } from "./sprites";
import { useGameStore } from "./store";
import type { WeaponId } from "./types";
import { Sim, unlocksFromRun } from "./world";
import { STAGE_COUNT } from "./stages";
import { liveText } from "./copy";
import { lightningAt, weatherAt } from "./weather";
import { ytSendScore } from "./yt";

const STEP = 1 / 60;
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
      let dt = (now - this.last) / 1000;
      this.last = now;
      // кадр уже запланирован выше; повторный requestAnimationFrame здесь удваивал цепочки кадров на паузе YouTube
      if (this.ytHold) return;
      this.tuneQuality(dt);
      if (dt > MAX_FRAME) dt = MAX_FRAME;
      const settings = useGameStore.getState().meta.settings;
      const screen = useGameStore.getState().screen;
      const playing = this.mode === "play" && !this.sim.frozen && (screen === "playing" || screen === "levelup");
      const attract = this.mode === "attract";
      if (playing || attract) {
        try {
          if (this.hitstop > 0) this.hitstop -= dt;
          else {
            this.acc += dt;
            let steps = 0;
            while (this.acc >= STEP && steps < 3) {
              this.acc -= STEP;
              steps += 1;
              this.tick(STEP);
            }
            if (this.acc >= STEP) this.acc = 0;
          }
        } catch (err) {
          this.acc = 0;
          if (import.meta.env.DEV && !this.loggedLoopError) {
            this.loggedLoopError = true;
            console.error("[engine] tick failed", err);
          }
        }
      }
      this.followCam(dt, settings.reducedMotion);
      this.stepAtmosphere(now, screen !== "paused" && !this.sim.frozen);
      if (screen !== "paused") {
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
      }
    };
    this.raf = requestAnimationFrame(loop);
  }

  ytHold = false;

  setYtHold(on: boolean) {
    this.ytHold = on;
    this.audio.setHeld(on);
    if (on) this.flushSave();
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
    this.sim.reset({ starter: "pulse", attract: false, mobile: this.isMobile() });
    this.sim.setupHero(0);
    this.sim.savePulse = 0;
    this.lastPulse = 0;
    const saved = fresh ? null : loadRun();
    if (saved) {
      this.sim.restore(saved);
      this.sim.checkpoint = saved;
      this.sim.savePulse = 1;
      this.lastPulse = 1;
    } else {
      this.sim.checkpoint = null;
      this.sim.stampRound();
    }
    this.taught = !!saved && (saved.stageN > 1 || saved.time > 2);
    this.cam.x = this.sim.player.x;
    this.cam.y = this.sim.player.y;
    this.cam.trauma = 0;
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

  backToMenu() {
    this.mode = "attract";
    this.sim.reset({ starter: "pulse", attract: true, mobile: this.isMobile() });
    useGameStore.getState().setScreen("menu");
    useGameStore.getState().setRun(null);
    useGameStore.getState().setCards([]);
  }

  pauseToggle() {
    const store = useGameStore.getState();
    if (this.mode !== "play") return;
    if (store.screen === "playing") {
      this.flushSave();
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
    else if (name === "pickup") this.audio.pickup();
    else if (name === "levelup") this.audio.levelup();
    else if (name === "hurt") this.audio.hurt();
    else if (name === "ape") this.audio.apeYell();
    else if (name === "rocket") this.audio.rocket();
    else if (name === "dash") this.audio.dash();
    else if (name === "stagger") this.audio.stagger();
    else if (name === "wind") this.audio.wind();
  }

  applySettings() {
    const s = useGameStore.getState().meta.settings;
    this.audio.setVolumes({ master: s.master, music: s.music, sfx: s.sfx });
  }

  private tick(dt: number) {
    const store = useGameStore.getState();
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
    const events = this.sim.step(dt, actions);
    for (const ev of events) {
      if (ev.type === "sfx") {
        if (ev.name === "shot") this.audio.shot(ev.gun);
        if (ev.name === "hit") this.audio.hit();
        if (ev.name === "explode") {
          this.audio.explode(true);
          this.hitstop = Math.max(this.hitstop, 0.05);
        }
        if (ev.name === "nade") {
          this.audio.nade();
          this.hitstop = Math.max(this.hitstop, 0.04);
        }
        if (ev.name === "pickup") this.audio.pickup();
        if (ev.name === "levelup") this.audio.levelup();
        if (ev.name === "hurt") this.audio.hurt();
        if (ev.name === "boss") this.audio.bossCry(ev.cry);
        if (ev.name === "ape") this.audio.apeYell();
        if (ev.name === "rocket") this.audio.rocket();
        if (ev.name === "dash") this.audio.dash();
        if (ev.name === "stagger") this.audio.stagger();
        if (ev.name === "wind") this.audio.wind();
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
        const meta = useGameStore.getState().meta;
        const unlocked = unlocksFromRun(ev.stats.time, ev.stats.kills).filter((id) => !meta.unlocked.includes(id));
        const newBest = ev.stats.score > meta.bestScore || ev.stats.time > meta.bestTime;
        const next = {
          ...meta,
          bestTime: Math.max(meta.bestTime, ev.stats.time),
          bestScore: Math.max(meta.bestScore, Math.floor(ev.stats.score)),
          bestKills: Math.max(meta.bestKills, ev.stats.kills),
          unlocked: [...meta.unlocked, ...unlocked],
          runs: [{ score: ev.stats.score, time: ev.stats.time, kills: ev.stats.kills, at: Date.now() }, ...meta.runs].slice(0, 8),
        };
        store.setMeta(next);
        if (next.bestScore > meta.bestScore) ytSendScore(next.bestScore);
        store.setRun({ ...ev.stats, newBest, unlocked });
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
    const screenNow = useGameStore.getState().screen;
    this.audio.setBoss(this.mode === "play" && screenNow !== "gameover" && (this.sim.phase === "warn" || this.sim.phase === "boss"));
    this.cam.trauma = 0;
    this.persist(dt);
    this.achAcc += dt;
    if (this.achAcc > 0.45 && this.mode === "play" && useGameStore.getState().screen === "playing") {
      this.achAcc = 0;
      this.note({});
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
      { kills: this.sim.player.kills, stage: this.sim.stageN, level: this.sim.player.level, guns: this.sim.weapons.length },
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
    useGameStore.getState().setHud({
      hp: p.hp,
      maxHp: p.maxHp,
      xp: mine ? mine.xp : meta.xp,
      xpNext: this.sim.xpNext(level),
      level,
      time: meta.time,
      kills: meta.kills,
      combo: meta.combo,
      score: meta.score | 0,
      weapons: [],
      bossName: liveText(this.sim.bossName, lang),
      wave: this.sim.wave,
      stage: this.sim.stageN,
      stageName: this.sim.storyLine(),
      rule: "",
      bossNo: this.sim.bossNo,
      banner: this.sim.bannerT > 0 ? liveText(this.sim.banner, lang) : null,
      phase,
      rest: this.sim.restT,
      wavesTotal: STAGE_COUNT,
      skillCd: this.sim.skillCd[slot] ?? 0,
      skillMax: this.sim.skillMax(slot),
      skillLeft: this.sim.skillLeft[slot] ?? 0,
      ghost,
      bossHp,
      bossMax,
      left: this.sim.waveBudget > 0 && phase === "wave" ? Math.max(0, this.sim.waveBudget - this.sim.waveSpawned + this.sim.enemies.filter((e) => e.alive && e.bits !== 1).length) : 0,
      goal: liveText(this.sim.objectiveText(), lang) ?? "",
      nudge: !this.taught && this.sim.stageN <= 1 && this.mode === "play" && phase === "wave",
      pending: this.sim.offers.size > 0 && this.sim.offers.has(slot),
    });
  }

  private followCam(_dt: number, _reduced: boolean) {
    const p = this.focus();
    const short = Math.min(this.canvas.width, this.canvas.height) / this.dpr;
    const span = this.sim.tunnel ? 400 : this.sim.ship ? 420 : CAM_SPAN;
    this.cam.zoom = Math.max(1, short) / span;
    // Камера чуть ниже героя: палец на стике снизу не закрывает его.
    const viewH = this.canvas.height / this.dpr / Math.max(0.05, this.cam.zoom);
    this.cam.x = p.x;
    this.cam.y = p.y + viewH * 0.12;
    this.cam.trauma = 0;
    void _dt;
    void _reduced;
  }

  private tuneQuality(rawDt: number) {
    // Паузы, переключение вкладок и долгие кадры в среднее не берём.
    if (rawDt <= 0 || rawDt > MAX_FRAME) return;
    if (useGameStore.getState().screen === "paused") return;
    this.frameAvg += (rawDt - this.frameAvg) * 0.05;
    this.tuneT += rawDt;
    if (this.tuneT < 1.5) return;
    this.tuneT = 0;
    if (this.frameAvg > 0.021 && this.dprScale > 0.7) {
      // Меньше ~48 кадров/с: снижаем разрешение.
      this.dprScale = Math.max(0.7, this.dprScale - 0.1);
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

  private isMobile() {
    return window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 720;
  }

  private wireProbe() {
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
