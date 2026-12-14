import { renderBoom, renderGun, renderLaunch, renderToss, type GunKind } from "./gunSynth";

/** Просчитанные звуки: выстрелы, взрыв, гранатомёт, бросок гранаты. */
type BakedSnd = GunKind | "boom" | "launch" | "toss";

function bake(key: BakedSnd, sr: number, seed: number): [Float32Array, Float32Array] {
  if (key === "boom") return renderBoom(sr, seed);
  if (key === "launch") return renderLaunch(sr, seed);
  if (key === "toss") return renderToss(sr, seed);
  return renderGun(key, sr, seed);
}

/** Громкость выстрелов: звуки просчитаны громкими (пик 0.9), здесь — их место в общей картине. */
const GUN_GAIN: Record<GunKind, number> = { rifle: 0.24, auto: 0.2, pistol: 0.22, shotgun: 0.3, thud: 0.24 };

export class AudioSys {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  music: GainNode | null = null;
  sfx: GainNode | null = null;
  comp: DynamicsCompressorNode | null = null;
  musicTimer: number | null = null;
  step = 0;
  muted = false;
  /** YouTube выключил звук. */
  youtubeMuted = false;
  /** Пауза от YouTube: тишина, пока не будет onResume. */
  held = false;
  boss = false;
  volumes = { master: 0.8, music: 0.45, sfx: 0.85 };
  /** «Темнота» мира: 0 день, 1 ночь — от неё зависят музыка и звуки природы. */
  mood = 0;
  private amb: GainNode | null = null;
  private windG: GainNode | null = null;
  private windF: BiquadFilterNode | null = null;
  private rainG: GainNode | null = null;
  private cricketG: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private birdLevel = 0;
  private birdTimer: number | null = null;

  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx({ latencyHint: "interactive" });
      this.master = this.ctx.createGain();
      this.music = this.ctx.createGain();
      this.sfx = this.ctx.createGain();
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14;
      this.comp.knee.value = 8;
      this.comp.ratio.value = 6;
      this.comp.attack.value = 0.002;
      this.comp.release.value = 0.08;
      this.music.connect(this.master);
      this.sfx.connect(this.comp);
      this.comp.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.applyVolumes();
      this.warmGuns();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  resume() {
    if (this.ctx?.state === "suspended") void this.ctx.resume();
  }

  setVolumes(v: { master: number; music: number; sfx: number }) {
    this.volumes = v;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx || !this.master || !this.music || !this.sfx) return;
    const now = this.ctx.currentTime;
    const master = this.youtubeMuted || this.held ? 0 : this.volumes.master ** 2;
    this.master.gain.setTargetAtTime(master, now, 0.02);
    this.music.gain.setTargetAtTime(this.volumes.music ** 2, now, 0.04);
    this.sfx.gain.setTargetAtTime(this.volumes.sfx ** 2, now, 0.02);
  }

  setYoutubeAudio(on: boolean) {
    this.youtubeMuted = !on;
    this.applyVolumes();
  }

  setHeld(on: boolean) {
    this.held = on;
    this.applyVolumes();
  }

  setBoss(on: boolean) {
    this.boss = on;
  }

  /** Накал боя 0..1: от него зависят ударные в музыке. */
  intensity = 0;
  setIntensity(v: number) {
    this.intensity += (Math.max(0, Math.min(1, v)) - this.intensity) * 0.08;
  }

  startMusic() {
    this.unlock();
    if (!this.ctx || this.musicTimer != null) return;
    this.step = 0;
    const tick = () => {
      if (!this.ctx || !this.music) return;
      const t = this.ctx.currentTime;
      const beat = this.boss ? 0.42 : 0.72;
      if (!this.held && !this.youtubeMuted) {
      if (this.boss) {
        if (this.step % 2 === 0) this.pulse(t, this.step % 4 === 0 ? 40 : 55, 0.16);
        if (this.step % 4 === 0) this.pad(t, this.step % 8 < 4 ? 73 : 82, 0.55);
        if (this.step % 8 === 6) this.blip(t, 156, 0.08, this.music);
      } else {
        if (this.step % 2 === 0) this.pulse(t, 48 + (this.step % 8 === 0 ? 4 : 0), 0.18);
        if (this.step % 4 === 0) this.pad(t, this.step % 16 < 8 ? 110 : 98, 0.9);
        if (this.step % 16 === 12) this.blip(t, 392, 0.04, this.music);
      }
      if (!this.boss) this.harmony(t, beat);
      // Ударные: появляются с накалом боя и всегда — на боссе.
      const heat = this.boss ? 1 : this.intensity;
      if (heat > 0.3) this.hat(t, this.step % 2 === 1 ? 0.5 : 0.28, beat);
      if (heat > 0.3 && this.step % 2 === 1) this.hat(t + beat / 2, 0.22, beat);
      if (heat > 0.55 && this.step % 4 === 0) this.kick(t, 0.9);
      if (heat > 0.8 && this.step % 8 === 6) this.kick(t, 0.6);
      if (heat > 0.55 && this.step % 4 === 2) this.snare(t);
      }
      this.step += 1;
      this.musicTimer = window.setTimeout(tick, beat * 1000);
    };
    tick();
  }

  stopMusic() {
    if (this.musicTimer != null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.setAmbience(0, 0, 0, 0, 0, false);
  }

  /** Аккорды и тихий перебор: днём светлее и мажорнее, ночью — минор и тишина. */
  private harmony(t: number, beat: number) {
    if (!this.ctx || !this.music) return;
    const night = this.mood > 0.45;
    const day: number[][] = [
      [261.6, 329.6, 392],
      [196, 246.9, 293.7],
      [220, 261.6, 329.6],
      [174.6, 220, 261.6],
    ];
    const dark: number[][] = [
      [220, 261.6, 329.6],
      [146.8, 174.6, 220],
      [174.6, 220, 261.6],
      [164.8, 196, 246.9],
    ];
    const prog = night ? dark : day;
    const chord = prog[Math.floor(this.step / 16) % 4]!;
    if (this.step % 16 === 0) {
      const len = beat * 16;
      for (const f of chord) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const lp = this.ctx.createBiquadFilter();
        o.type = "triangle";
        o.frequency.value = f * (night ? 0.5 : 1);
        lp.type = "lowpass";
        lp.frequency.value = night ? 520 : 900;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(night ? 0.02 : 0.016, t + len * 0.22);
        g.gain.linearRampToValueAtTime(0.0001, t + len);
        o.connect(lp);
        lp.connect(g);
        g.connect(this.music);
        o.start(t);
        o.stop(t + len + 0.05);
        o.onended = () => {
          o.disconnect();
          lp.disconnect();
          g.disconnect();
        };
      }
    }
    if (night) {
      if (this.step % 6 === 3) this.blip(t, chord[(this.step / 3) % 3 | 0]! * 0.5, 0.5, this.music, 0.025);
    } else if (this.step % 8 === 0) {
      this.blip(t, chord[(this.step / 8) % 3 | 0]! * 2, 0.22, this.music, 0.02);
    }
  }

  // ───────── Звуки природы ─────────

  private noiseSrc() {
    const ctx = this.ctx!;
    if (!this.noiseBuf) {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    return s;
  }

  private buildAmbience() {
    if (!this.ctx || !this.music || this.amb) return;
    const ctx = this.ctx;
    this.amb = ctx.createGain();
    this.amb.connect(this.music);
    // Ветер: фильтрованный шум, частота и порывы медленно плывут.
    const w = this.noiseSrc();
    const wf = ctx.createBiquadFilter();
    wf.type = "bandpass";
    wf.frequency.value = 420;
    wf.Q.value = 0.8;
    const wg = ctx.createGain();
    wg.gain.value = 0;
    const gust = ctx.createGain();
    gust.gain.value = 0.75;
    w.connect(wf);
    wf.connect(wg);
    wg.connect(gust);
    gust.connect(this.amb);
    const l1 = ctx.createOscillator();
    l1.frequency.value = 0.13;
    const l1g = ctx.createGain();
    l1g.gain.value = 160;
    l1.connect(l1g);
    l1g.connect(wf.frequency);
    const l2 = ctx.createOscillator();
    l2.frequency.value = 0.21;
    const l2g = ctx.createGain();
    l2g.gain.value = 0.25;
    l2.connect(l2g);
    l2g.connect(gust.gain);
    w.start();
    l1.start();
    l2.start();
    this.windG = wg;
    this.windF = wf;
    // Дождь: ровный высокий шум.
    const r = this.noiseSrc();
    const rh = ctx.createBiquadFilter();
    rh.type = "highpass";
    rh.frequency.value = 1400;
    const rb = ctx.createBiquadFilter();
    rb.type = "bandpass";
    rb.frequency.value = 4200;
    rb.Q.value = 0.4;
    const rg = ctx.createGain();
    rg.gain.value = 0;
    r.connect(rh);
    rh.connect(rb);
    rb.connect(rg);
    rg.connect(this.amb);
    r.start();
    this.rainG = rg;
    // Сверчки: два тона с быстрой трелью и паузами между «фразами».
    const cg = ctx.createGain();
    cg.gain.value = 0;
    cg.connect(this.amb);
    for (const [f, rate, grp] of [
      [4400, 14, 0.9],
      [4750, 17, 0.7],
    ] as const) {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const am = ctx.createGain();
      am.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rate;
      const lg = ctx.createGain();
      lg.gain.value = 0.5;
      lfo.connect(lg);
      lg.connect(am.gain);
      const gp = ctx.createGain();
      gp.gain.value = 0.5;
      const lfo2 = ctx.createOscillator();
      lfo2.frequency.value = grp;
      const lg2 = ctx.createGain();
      lg2.gain.value = 0.5;
      lfo2.connect(lg2);
      lg2.connect(gp.gain);
      o.connect(am);
      am.connect(gp);
      gp.connect(cg);
      o.start();
      lfo.start();
      lfo2.start();
    }
    this.cricketG = cg;
  }

  private chirp(level: number) {
    if (!this.ctx || !this.amb) return;
    const ctx = this.ctx;
    const notes = 2 + Math.floor(Math.random() * 3);
    const f0 = 2300 + Math.random() * 1700;
    const up = Math.random() < 0.5 ? 1.25 : 0.8;
    for (let i = 0; i < notes; i++) {
      const t = ctx.currentTime + i * 0.11;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * up, t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.15 * level, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g);
      g.connect(this.amb);
      o.start(t);
      o.stop(t + 0.1);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    }
  }

  private birdTick = () => {
    this.birdTimer = null;
    if (this.birdLevel > 0.08 && Math.random() < 0.3 + this.birdLevel * 0.6) this.chirp(this.birdLevel);
    if (this.birdLevel > 0.02) this.birdTimer = window.setTimeout(this.birdTick, 700 + Math.random() * 2600);
  };

  /**
   * Звуки природы под погоду и время суток: ветер, дождь, сверчки ночью, птицы днём.
   * Вызывается каждые ~0.1 с. active=false — всё плавно затихает.
   */
  setAmbience(light: number, rain: number, fog: number, wind: number, storm: number, active: boolean) {
    this.mood = light;
    if (!this.ctx || !this.music) return;
    if (!this.amb) {
      if (!active) return;
      this.buildAmbience();
    }
    const now = this.ctx.currentTime;
    const k = active ? 1 : 0;
    const dayK = Math.max(0, 1 - light * 2.2) * (1 - Math.min(1, rain * 1.4)) * (1 - fog * 0.5);
    const nightK = Math.max(0, Math.min(1, (light - 0.35) / 0.5)) * (1 - Math.min(1, rain * 1.6));
    this.windG?.gain.setTargetAtTime(k * (0.05 + 0.1 * wind + 0.08 * storm), now, 1.2);
    this.windF?.frequency.setTargetAtTime(360 + wind * 520, now, 1.5);
    this.rainG?.gain.setTargetAtTime(k * 0.5 * rain, now, 0.8);
    this.cricketG?.gain.setTargetAtTime(k * 0.05 * nightK, now, 1.5);
    this.birdLevel = k * dayK;
    if (this.birdLevel > 0.05 && this.birdTimer == null) this.birdTimer = window.setTimeout(this.birdTick, 600);
  }

  /** Раскат грома спустя delay секунд после вспышки. */
  thunder(delay = 0.6) {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const n = this.noiseSrc();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.exponentialRampToValueAtTime(70, t + 2.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.7, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.6);
    g.gain.linearRampToValueAtTime(0.4, t + 1.0);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
    n.connect(lp);
    lp.connect(g);
    g.connect(this.sfx);
    n.start(t);
    n.stop(t + 3.1);
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(52, t);
    o.frequency.exponentialRampToValueAtTime(26, t + 2);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.linearRampToValueAtTime(0.4, t + 0.1);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(og);
    og.connect(this.sfx);
    o.start(t);
    o.stop(t + 2.3);
    n.onended = () => {
      n.disconnect();
      lp.disconnect();
      g.disconnect();
    };
    o.onended = () => {
      o.disconnect();
      og.disconnect();
    };
  }


  shot(kind: "pistol" | "auto" | "shotgun" | "thud" | "blaster" = "pistol") {
    this.unlock();
    const gap = kind === "auto" || kind === "blaster" ? 0.18 : kind === "shotgun" ? 0.45 : 0.12;
    if (!this.zGate("shot:" + kind, gap)) return;
    // Основное оружие героя — винтовка; очередь — суше и короче.
    const gun: GunKind = kind === "blaster" ? "rifle" : kind;
    this.playGun(gun, GUN_GAIN[gun]);
  }

  /** Готовые звуки выстрелов: по 4 варианта на оружие, чтобы очередь не звучала одним и тем же звуком. */
  private gunBufs = new Map<BakedSnd, AudioBuffer[]>();

  private gunVariant(kind: BakedSnd, seed: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const [l, r] = bake(kind, this.ctx.sampleRate, seed);
    return this.addGunBuf(kind, l, r);
  }

  private addGunBuf(kind: BakedSnd, l: Float32Array, r: Float32Array): AudioBuffer | null {
    if (!this.ctx) return null;
    let list = this.gunBufs.get(kind);
    if (!list) this.gunBufs.set(kind, (list = []));
    if (list.length >= 4) return null;
    const b = this.ctx.createBuffer(2, l.length, this.ctx.sampleRate);
    b.getChannelData(0).set(l);
    b.getChannelData(1).set(r);
    list.push(b);
    return b;
  }

  /**
   * Просчитать звуки выстрелов заранее — в фоновом потоке, кадры игры не замирают.
   * Нет потоков — по одному варианту в свободное время.
   */
  private warmGuns() {
    if (!this.ctx) return;
    const jobs: [BakedSnd, number][] = [];
    for (let seed = 1; seed <= 4; seed++) for (const k of ["rifle", "auto", "boom", "launch", "toss", "shotgun", "thud", "pistol"] as BakedSnd[]) jobs.push([k, seed]);
    try {
      const w = new Worker(new URL("./gunWorker.ts", import.meta.url), { type: "module" });
      let left = jobs.length;
      w.onmessage = (e: MessageEvent<{ key: BakedSnd; l: Float32Array; r: Float32Array }>) => {
        this.addGunBuf(e.data.key, e.data.l, e.data.r);
        if (--left <= 0) w.terminate();
      };
      w.onerror = () => {
        w.terminate();
        this.warmGunsIdle(jobs);
      };
      for (const [key, seed] of jobs) w.postMessage({ key, sr: this.ctx.sampleRate, seed });
      return;
    } catch {
      this.warmGunsIdle(jobs);
    }
  }

  private warmGunsIdle(jobs: [BakedSnd, number][]) {
    const idle = (fn: () => void) =>
      typeof requestIdleCallback === "function" ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 60);
    const next = () => {
      const job = jobs.shift();
      if (!job) return;
      const [k, seed] = job;
      if ((this.gunBufs.get(k)?.length ?? 0) < 4) this.gunVariant(k, seed + 10 * (this.gunBufs.get(k)?.length ?? 0));
      idle(next);
    };
    idle(next);
  }

  private lastGun = -1;

  private playGun(kind: BakedSnd, gain: number) {
    if (!this.ctx || !this.sfx) return;
    let list = this.gunBufs.get(kind);
    // Ещё не просчитан — один вариант сразу, остальные догонит warmGuns.
    if (!list?.length) {
      this.gunVariant(kind, 1);
      list = this.gunBufs.get(kind);
    }
    if (!list?.length) return;
    let i = Math.floor(Math.random() * list.length);
    if (i === this.lastGun) i = (i + 1) % list.length;
    this.lastGun = i;
    const src = this.ctx.createBufferSource();
    src.buffer = list[i]!;
    // Чуть разная высота и громкость — живее.
    src.playbackRate.value = 0.95 + Math.random() * 0.1;
    const g = this.ctx.createGain();
    g.gain.value = gain * (0.9 + Math.random() * 0.15);
    src.connect(g);
    g.connect(this.sfx);
    src.start();
    src.onended = () => {
      src.disconnect();
      g.disconnect();
    };
  }

  nade() {
    this.unlock();
    if (!this.zGate("boom", 0.07)) return;
    this.playGun("boom", 0.42);
  }

  /** Выстрел гранатомёта. */
  launch() {
    this.unlock();
    this.playGun("launch", 0.42);
  }

  /** Бросок гранаты. */
  toss() {
    this.unlock();
    this.playGun("toss", 0.3);
  }

  rocket() {
    this.unlock();
    this.gtaGun(0.05, 400, 70, 0.14, 0.4, 0.04);
    this.noiseBurst(0.16, 0.12, 700, 120, 0.35);
  }

  bossCry(kind?: string) {
    this.unlock();
    const t = this.now();
    if (kind === "titan") {
      this.blip(t, 920, 0.07, this.sfx, 0.12);
      this.blip(t + 0.08, 1380, 0.06, this.sfx, 0.1);
      this.blip(t + 0.16, 760, 0.1, this.sfx, 0.11);
      this.blip(t + 0.28, 1560, 0.05, this.sfx, 0.08);
      this.noiseBurst(0.1, 0.07, 2000, 700, 0.45);
      this.thump(80, 0.16);
      return;
    }
    if (kind === "hydra") {
      this.thump(70, 0.22);
      this.blip(t, 180, 0.28, this.sfx, 0.14);
      this.blip(t + 0.16, 140, 0.32, this.sfx, 0.12);
      this.noiseBurst(0.3, 0.1, 400, 80, 0.4);
      return;
    }
    if (kind === "blob") {
      // влажный рёв: низкий гул, булькающие переливы и хруст костей
      this.thump(44, 0.45);
      this.blip(t, 70, 0.5, this.sfx, 0.16);
      this.blip(t + 0.12, 96, 0.34, this.sfx, 0.12);
      this.blip(t + 0.3, 62, 0.4, this.sfx, 0.12);
      this.noiseBurst(0.5, 0.14, 500, 60, 0.45);
      return;
    }
    if (kind === "core") {
      this.thump(48, 0.4);
      this.blip(t, 90, 0.45, this.sfx, 0.16);
      this.noiseBurst(0.35, 0.16, 220, 50, 0.35);
      return;
    }
    this.blip(t, 620, 0.08, this.sfx, 0.1);
    this.blip(t + 0.1, 480, 0.1, this.sfx, 0.1);
    this.blip(t + 0.22, 700, 0.12, this.sfx, 0.08);
    this.noiseBurst(0.16, 0.08, 1400, 300, 0.5);
  }

  /** Обезьяна приближается: «у-у-у — А-А!» — нарастающее уханье с визгом в конце, отдельно от крика при краже. */
  apeComing() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("apeComing", 1.2)) return;
    const t0 = this.now();
    // Четыре «у-у» всё выше и громче, потом визг.
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * 0.14;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      const f = 300 + i * 70;
      o.frequency.setValueAtTime(f * 0.8, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.09);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 + i * 0.02, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g);
      g.connect(this.sfx);
      o.start(t);
      o.stop(t + 0.14);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    }
    const ts = t0 + 0.6;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(900, ts);
    o.frequency.exponentialRampToValueAtTime(1500, ts + 0.12);
    o.frequency.exponentialRampToValueAtTime(700, ts + 0.32);
    g.gain.setValueAtTime(0, ts);
    g.gain.linearRampToValueAtTime(0.06, ts + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, ts + 0.34);
    o.connect(g);
    g.connect(this.sfx);
    o.start(ts);
    o.stop(ts + 0.36);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  apeYell() {
    const t = this.now();
    const f = 680 + Math.random() * 420;
    this.blip(t, f, 0.12, this.sfx, 0.1);
    this.blip(t + 0.08, f * 1.35, 0.1, this.sfx, 0.08);
    this.blip(t + 0.16, f * 0.7, 0.14, this.sfx, 0.09);
    this.noiseBurst(0.1, 0.07, 1600, 400, 0.6);
  }

  private zLast: Record<string, number> = {};

  /** Не даём одинаковым звукам зомби слипаться в кашу. */
  private zGate(key: string, gap: number) {
    const t = this.now();
    if (t - (this.zLast[key] ?? -9) < gap) return false;
    this.zLast[key] = t;
    return true;
  }

  /**
   * Голос зомби: низ, второй тон чуть вразлад, форманты «у/а/о» и хрип.
   * Собирается на лету, без файлов.
   */
  private voice(o: {
    f0: number;
    f1: number;
    dur: number;
    gain: number;
    form: [number, number, number, number];
    wob?: number;
    rasp?: number;
    delay?: number;
  }) {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + (o.delay ?? 0);
    const end = t + o.dur;
    const nodes: AudioNode[] = [];
    const keep = <T extends AudioNode>(n: T) => {
      nodes.push(n);
      return n;
    };

    const out = keep(ctx.createGain());
    const peak = o.gain * 2.4;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(peak, t + Math.min(0.11, o.dur * 0.32));
    out.gain.linearRampToValueAtTime(peak * 0.55, t + o.dur * 0.66);
    out.gain.exponentialRampToValueAtTime(0.0001, end);
    out.connect(this.sfx);

    const low = keep(ctx.createBiquadFilter());
    low.type = "lowpass";
    low.Q.value = 0.5;
    low.frequency.setValueAtTime(2200, t);
    low.frequency.exponentialRampToValueAtTime(1200, end);
    low.connect(out);

    const trem = keep(ctx.createGain());
    trem.gain.value = 1;
    trem.connect(low);
    const breath = keep(ctx.createOscillator());
    const breathG = keep(ctx.createGain());
    breath.frequency.value = 3.4 + Math.random() * 2.4;
    breathG.gain.value = 0.2;
    breath.connect(breathG);
    breathG.connect(trem.gain);

    const tone = (type: OscillatorType, mul: number, detune: number) => {
      const osc = keep(ctx.createOscillator());
      osc.type = type;
      osc.detune.setValueAtTime(detune, t);
      osc.frequency.setValueAtTime(Math.max(36, o.f0 * mul), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1 * mul), end);
      return osc;
    };
    const main = tone("triangle", 1, 0);
    const thick = tone("triangle", 1, (Math.random() * 2 - 1) * 16);
    const sub = tone("sine", 0.5, 0);
    const wob = keep(ctx.createOscillator());
    const wobG = keep(ctx.createGain());
    wob.frequency.value = 4.2 + Math.random() * 2.8;
    wobG.gain.value = o.f0 * (o.wob ?? 0.04);
    wob.connect(wobG);
    wobG.connect(main.frequency);
    wobG.connect(thick.frequency);

    const subG = keep(ctx.createGain());
    subG.gain.value = 0.62;
    sub.connect(subG);
    subG.connect(trem);

    const [a1, a2, b1, b2] = o.form;
    const formant = (src: OscillatorNode, fa: number, fb: number, q: number, level: number) => {
      const f = keep(ctx.createBiquadFilter());
      f.type = "bandpass";
      f.Q.value = q;
      f.frequency.setValueAtTime(fa, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(90, fb), end);
      const g = keep(ctx.createGain());
      g.gain.value = level;
      src.connect(f);
      f.connect(g);
      g.connect(trem);
    };
    formant(main, a1, b1, 3.6, 1);
    formant(main, a2, b2, 5.2, 0.48);
    formant(main, Math.min(1600, a2 * 1.4), Math.min(1600, b2 * 1.2), 1.6, 0.06);
    formant(thick, a1 * 0.96, b1, 3.2, 0.4);

    if ((o.rasp ?? 0) > 0) {
      const n = keep(ctx.createBufferSource());
      const len = Math.max(1, Math.floor(ctx.sampleRate * o.dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let rasp = 0;
      for (let i = 0; i < len; i++) {
        rasp = rasp * 0.82 + (Math.random() * 2 - 1) * 0.18;
        d[i] = rasp;
      }
      n.buffer = buf;
      const nf = keep(ctx.createBiquadFilter());
      nf.type = "bandpass";
      nf.frequency.setValueAtTime((a1 + a2) * 0.55, t);
      nf.frequency.exponentialRampToValueAtTime(Math.max(140, (b1 + b2) * 0.45), end);
      nf.Q.value = 0.8;
      const ng = keep(ctx.createGain());
      ng.gain.value = (o.rasp ?? 0) * 0.22;
      n.connect(nf);
      nf.connect(ng);
      ng.connect(trem);
      n.start(t);
      n.stop(end + 0.02);
    }

    for (const osc of [main, thick, sub, wob, breath]) {
      osc.start(t);
      osc.stop(end + 0.03);
    }
    main.onended = () => {
      for (const n of nodes) n.disconnect();
    };
  }

  /** Протяжный стон. Несколько разных глоток, крупные — ниже. */
  // ───────── Голоса зомби: заранее записаны (OfflineAudioContext считает их в звуковом потоке, не в кадре) ─────────
  private voiceBank = new Map<string, AudioBuffer[]>();
  private voiceWarm = false;

  /** Записать по 4 варианта каждого голоса. Пока не готово — голос собирается вживую, как раньше. */
  private warmVoices() {
    if (this.voiceWarm || !this.ctx || typeof OfflineAudioContext === "undefined") return;
    this.voiceWarm = true;
    const jobs: [string, () => void][] = [];
    for (let i = 0; i < 4; i++) {
      jobs.push(["groan", () => this.zGroanRaw(1, false)]);
      jobs.push(["hurt", () => this.zHurtRaw(1)]);
      jobs.push(["die", () => this.zDieRaw(1, false)]);
      jobs.push(["bite", () => this.zBiteRaw(1)]);
      if (i < 2) {
        jobs.push(["groanBig", () => this.zGroanRaw(1, true)]);
        jobs.push(["dieBig", () => this.zDieRaw(1, true)]);
      }
    }
    const sr = this.ctx.sampleRate;
    const next = () => {
      const job = jobs.shift();
      if (!job || !this.ctx) return;
      const [key, play] = job;
      const off = new OfflineAudioContext(2, Math.round(sr * 1.9), sr);
      const realCtx = this.ctx;
      const realSfx = this.sfx;
      const out = off.createGain();
      out.connect(off.destination);
      // Строим граф голоса в «записывающем» контексте и сразу возвращаем настоящий.
      this.ctx = off as unknown as AudioContext;
      this.sfx = out;
      try {
        play();
      } finally {
        this.ctx = realCtx;
        this.sfx = realSfx;
      }
      void off
        .startRendering()
        .then((buf) => {
          let list = this.voiceBank.get(key);
          if (!list) this.voiceBank.set(key, (list = []));
          list.push(buf);
        })
        .catch(() => {})
        .finally(() => setTimeout(next, 30));
    };
    setTimeout(next, 400);
  }

  private playVoice(key: string, vol: number): boolean {
    const list = this.voiceBank.get(key);
    if (!list?.length || !this.ctx || !this.sfx) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = list[Math.floor(Math.random() * list.length)]!;
    src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfx);
    src.start();
    src.onended = () => {
      src.disconnect();
      g.disconnect();
    };
    return true;
  }

  zGroan(vol = 0.6, big = false) {
    if (!this.zGate("groan", 2.4)) return;
    this.warmVoices();
    if (!this.playVoice(big ? "groanBig" : "groan", vol)) this.zGroanRaw(vol, big);
  }

  /** Короткий всхлип, когда зомби получает пулю. */
  zHurt(vol = 0.6) {
    if (!this.zGate("hurt", 0.7)) return;
    this.warmVoices();
    if (!this.playVoice("hurt", vol)) this.zHurtRaw(vol);
  }

  /** Падающий стон и глухой удар тела. */
  zDie(vol = 0.6, big = false) {
    if (!this.zGate("die", 0.55)) return;
    this.warmVoices();
    if (!this.playVoice(big ? "dieBig" : "die", vol)) this.zDieRaw(vol, big);
  }

  /** Рык и щелчок зубов при укусе. */
  zBite(vol = 0.6) {
    if (!this.zGate("bite", 0.7)) return;
    this.warmVoices();
    if (!this.playVoice("bite", vol)) this.zBiteRaw(vol);
  }

  private zGroanRaw(vol: number, big: boolean) {
    const k = 0.82 + Math.random() * 0.36;
    const v = Math.random();
    if (big) {
      this.voice({ f0: 58 * k, f1: 40 * k, dur: 1.15 + Math.random() * 0.45, gain: 0.22 * vol, form: [340, 620, 260, 480], rasp: 0.09, wob: 0.035 });
      return;
    }
    if (v < 0.34) {
      this.voice({ f0: 92 * k, f1: 68 * k, dur: 0.85 + Math.random() * 0.35, gain: 0.16 * vol, form: [390, 760, 280, 540], rasp: 0.07, wob: 0.05 });
    } else if (v < 0.67) {
      this.voice({ f0: 78 * k, f1: 118 * k, dur: 0.42, gain: 0.14 * vol, form: [480, 860, 360, 640], rasp: 0.06, wob: 0.04 });
      this.voice({ f0: 118 * k, f1: 64 * k, dur: 0.55, gain: 0.13 * vol, form: [720, 1040, 340, 560], delay: 0.34, rasp: 0.08, wob: 0.06 });
    } else {
      this.voice({ f0: 104 * k, f1: 86 * k, dur: 0.5 + Math.random() * 0.25, gain: 0.15 * vol, form: [560, 980, 420, 760], rasp: 0.1, wob: 0.07 });
      this.voice({ f0: 70 * k, f1: 54 * k, dur: 0.36, gain: 0.08 * vol, form: [300, 520, 240, 420], delay: 0.28, rasp: 0.04 });
    }
  }

  /** Короткий всхлип, когда зомби получает пулю. */
  private zHurtRaw(vol: number) {
    const k = 0.86 + Math.random() * 0.3;
    this.voice({ f0: 168 * k, f1: 90 * k, dur: 0.16, gain: 0.13 * vol, form: [620, 980, 400, 640], rasp: 0.11, wob: 0.03 });
  }

  /** Падающий стон и глухой удар тела. */
  private zDieRaw(vol: number, big: boolean) {
    const k = 0.84 + Math.random() * 0.3;
    this.voice({
      f0: (big ? 78 : 128) * k,
      f1: (big ? 32 : 46) * k,
      dur: big ? 1.05 : 0.55,
      gain: (big ? 0.2 : 0.16) * vol,
      form: [640, 980, 280, 460],
      rasp: 0.09,
      wob: 0.055,
    });
    this.noiseBurst(big ? 0.2 : 0.12, 0.05 * vol, 700, 140, 0.7);
    if (big) this.thump(48, 0.28);
  }

  /** Рык и щелчок зубов при укусе. */
  private zBiteRaw(vol: number) {
    const k = 0.88 + Math.random() * 0.28;
    this.voice({ f0: 96 * k, f1: 62 * k, dur: 0.22, gain: 0.17 * vol, form: [460, 820, 340, 560], rasp: 0.14, wob: 0.08 });
    this.noiseBurst(0.05, 0.08 * vol, 1800, 700, 1.4);
    this.noiseBurst(0.04, 0.05 * vol, 2400, 900, 2);
  }

  hit() {
    if (!this.zGate("hit", 0.16)) return;
    this.blip(this.now(), 180 + Math.random() * 30, 0.04, this.sfx, 0.035);
  }

  explode(big = false) {
    this.unlock();
    this.gtaGun(big ? 0.12 : 0.06, 280, big ? 55 : 80, big ? 0.28 : 0.14, big ? 0.7 : 0.4, big ? 0.12 : 0.05);
    this.noiseBurst(big ? 0.28 : 0.12, big ? 0.22 : 0.1, 600, 50, 0.4);
  }

  pickup() {
    this.blip(this.now(), 880, 0.06, this.sfx, 0.05);
    this.blip(this.now() + 0.04, 1180, 0.07, this.sfx, 0.04);
  }

  levelup() {
    const t = this.now();
    this.blip(t, 523, 0.12, this.sfx, 0.08);
    this.blip(t + 0.08, 659, 0.12, this.sfx, 0.08);
    this.blip(t + 0.16, 784, 0.18, this.sfx, 0.1);
  }

  /**
   * Герою попали: глухой удар по телу, царапание когтей и короткий вскрик «угх».
   * Голос — пила через два формантных фильтра, тон каждый раз немного другой.
   * last — потерял последнее сердце: удар тяжелее, вскрик ниже и длиннее.
   */
  private hurtAt = -1;
  hurt(last = false) {
    this.unlock();
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const out = this.sfx;
    const t = ctx.currentTime;
    if (t - this.hurtAt < 0.12) return;
    this.hurtAt = t;
    const kill: AudioNode[] = [];
    const done = (src: AudioScheduledSourceNode) => {
      src.onended = () => {
        for (const n of kill) n.disconnect();
      };
    };
    // Удар по телу: низкий «бум» с быстрым спадом тона.
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(last ? 120 : 150, t);
    o.frequency.exponentialRampToValueAtTime(last ? 38 : 48, t + 0.14);
    og.gain.setValueAtTime(last ? 0.42 : 0.32, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + (last ? 0.24 : 0.16));
    o.connect(og);
    og.connect(out);
    o.start(t);
    o.stop(t + 0.26);
    kill.push(o, og);
    // Шлепок и царапание когтей по куртке.
    this.noiseBurst(0.07, 0.16, 900, 300, 0.7);
    const scr = this.noiseSrc();
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.Q.value = 2.2;
    hp.frequency.setValueAtTime(3200, t + 0.01);
    hp.frequency.exponentialRampToValueAtTime(5200, t + 0.09);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    scr.connect(hp);
    hp.connect(sg);
    sg.connect(out);
    scr.start(t, Math.random() * 2);
    scr.stop(t + 0.13);
    kill.push(scr, hp, sg);
    // Вскрик «угх»: пила → две форманты (гласная «а»/«у»), тон падает.
    const vt = t + 0.015;
    const len = last ? 0.36 : 0.22;
    const f0 = (last ? 128 : 165) * (0.92 + Math.random() * 0.16);
    const v = ctx.createOscillator();
    v.type = "sawtooth";
    v.frequency.setValueAtTime(f0 * 1.12, vt);
    v.frequency.exponentialRampToValueAtTime(f0 * 0.72, vt + len);
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0.0001, vt);
    vg.gain.exponentialRampToValueAtTime(last ? 0.2 : 0.15, vt + 0.025);
    vg.gain.exponentialRampToValueAtTime(0.0001, vt + len);
    const ah = Math.random() < 0.5;
    const mix = ctx.createGain();
    mix.gain.value = 1;
    for (const [f, q, g] of [
      [ah ? 720 : 520, 6, 1],
      [ah ? 1150 : 900, 7, 0.55],
      [2500, 8, 0.18],
    ] as const) {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f;
      bp.Q.value = q;
      const bg = ctx.createGain();
      bg.gain.value = g;
      v.connect(bp);
      bp.connect(bg);
      bg.connect(mix);
      kill.push(bp, bg);
    }
    mix.connect(vg);
    vg.connect(out);
    v.start(vt);
    v.stop(vt + len + 0.03);
    kill.push(v, mix, vg);
    done(v);
  }

  dash() {
    this.unlock();
    this.noiseBurst(0.1, 0.07, 1700, 220, 0.48);
    this.blip(this.now(), 160, 0.09, this.sfx, 0.07);
  }

  /**
   * Уклонение (кувырок): шумовой «вжух» воздуха с подъёмом и спадом тона,
   * шорох куртки и в конце — мягкое приземление с хрустом гравия под ботинком.
   */
  dodge() {
    this.unlock();
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const pitch = 0.9 + Math.random() * 0.2;
    // Вжух: полосовой шум, частота взлетает и опадает, громкость нарастает и гаснет.
    const air = this.noiseSrc();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(420 * pitch, t);
    bp.frequency.exponentialRampToValueAtTime(2300 * pitch, t + 0.09);
    bp.frequency.exponentialRampToValueAtTime(650 * pitch, t + 0.26);
    const ga = ctx.createGain();
    ga.gain.setValueAtTime(0.0001, t);
    ga.gain.exponentialRampToValueAtTime(0.16, t + 0.06);
    ga.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    air.connect(bp);
    bp.connect(ga);
    ga.connect(this.sfx);
    air.start(t, Math.random() * 2);
    air.stop(t + 0.3);
    air.onended = () => {
      air.disconnect();
      bp.disconnect();
      ga.disconnect();
    };
    // Шорох куртки: короткий высокий шум, чуть позже вжуха.
    window.setTimeout(() => {
      if (this.ctx === ctx) this.noiseBurst(0.07, 0.035, 4200, 2600, 0.8);
    }, 40);
    // Приземление: глухой толчок и хруст гравия.
    window.setTimeout(() => {
      if (this.ctx !== ctx || !this.sfx) return;
      const tl = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(110, tl);
      o.frequency.exponentialRampToValueAtTime(55, tl + 0.09);
      g.gain.setValueAtTime(0.09, tl);
      g.gain.exponentialRampToValueAtTime(0.001, tl + 0.1);
      o.connect(g);
      g.connect(this.sfx);
      o.start(tl);
      o.stop(tl + 0.12);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
      this.noiseBurst(0.08, 0.05, 1500, 700, 0.6);
    }, 210);
  }

  stagger() {
    this.unlock();
    this.thump(96, 0.14);
    this.blip(this.now(), 128, 0.08, this.sfx, 0.1);
    this.noiseBurst(0.07, 0.05, 820, 180, 0.32);
  }

  /** Мультяшное «пиу-у»: зомби улетает звёздочкой — свисток вверх с пружинкой. */
  boing() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("boing", 0.18)) return;
    const t = this.now();
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(1500, t + 0.45);
    // Дрожание, как у пружины.
    const lfo = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    lfo.frequency.value = 22;
    lg.gain.value = 40;
    lfo.connect(lg);
    lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t);
    lfo.start(t);
    o.stop(t + 0.6);
    lfo.stop(t + 0.6);
    o.onended = () => {
      o.disconnect();
      lfo.disconnect();
      lg.disconnect();
      g.disconnect();
    };
    this.blip(t + 0.5, 1800, 0.12, this.sfx, 0.035);
  }

  /** Поскользнулся: свист вниз и шлепок. */
  slip() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("slip", 0.12)) return;
    const t = this.now();
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(1400, t);
    o.frequency.exponentialRampToValueAtTime(180, t + 0.28);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + 0.32);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
    this.blip(t + 0.3, 90, 0.12, this.sfx, 0.09);
  }

  /** Сигнализация машины: два тона туда-сюда. */
  alarm() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("alarm", 0.5)) return;
    const t = this.now();
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(880, t);
    o.frequency.setValueAtTime(660, t + 0.15);
    o.frequency.setValueAtTime(880, t + 0.3);
    o.frequency.setValueAtTime(660, t + 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.022, t + 0.02);
    g.gain.setValueAtTime(0.022, t + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.6);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + 0.62);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  /** Голосовой слог: пила через «гласную» полосу (формант), высота скользит from→to. */
  private vowel(t: number, dur: number, from: number, to: number, vol: number, formant = 850) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(from, t);
    o.frequency.linearRampToValueAtTime(to, t + dur);
    const f1 = ctx.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = formant;
    f1.Q.value = 4;
    const f2 = ctx.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = formant * 1.45;
    f2.Q.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f1);
    o.connect(f2);
    f1.connect(g);
    f2.connect(g);
    g.connect(this.sfx!);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      f1.disconnect();
      f2.disconnect();
      g.disconnect();
    };
  }

  /** Перед чихом: «а… а-а-а…» — два вдоха, каждый выше. */
  preSneeze() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("preSneeze", 0.5)) return;
    const t = this.now();
    this.vowel(t, 0.22, 230, 270, 0.09);
    this.vowel(t + 0.32, 0.38, 270, 380, 0.11);
  }

  /** «АП-ЧХИ!»: короткое «ап», громкое шипящее «чхи» с хлопком и писк «и» в конце. */
  sneeze() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("sneeze", 0.5)) return;
    const ctx = this.ctx;
    const t = this.now();
    this.vowel(t, 0.07, 330, 300, 0.12);
    const n = this.noiseSrc();
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t + 0.07);
    g.gain.linearRampToValueAtTime(0.5, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.002, t + 0.38);
    n.connect(hp);
    hp.connect(g);
    g.connect(this.sfx);
    n.start(t + 0.07);
    n.stop(t + 0.4);
    n.onended = () => {
      n.disconnect();
      hp.disconnect();
      g.disconnect();
    };
    // Хлопок воздуха.
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(160, t + 0.07);
    o.frequency.exponentialRampToValueAtTime(50, t + 0.25);
    og.gain.setValueAtTime(0.25, t + 0.07);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(og);
    og.connect(this.sfx);
    o.start(t + 0.07);
    o.stop(t + 0.3);
    o.onended = () => {
      o.disconnect();
      og.disconnect();
    };
    // «…и!» — гласная повыше.
    this.vowel(t + 0.16, 0.18, 420, 360, 0.07, 2300);
  }

  /** Шум с фильтром в момент t (общий буфер шума, без новых массивов). */
  private noiseAt(t: number, dur: number, gain: number, f0: number, f1: number, q: number, type: BiquadFilterType = "bandpass") {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const n = this.noiseSrc();
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.03, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    n.start(t, Math.random() * 2);
    n.stop(t + dur + 0.02);
    n.onended = () => {
      n.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  /** Тон, скользящий по частоте (короткий «голос» или удар). */
  private tone(t: number, dur: number, from: number, to: number, gain: number, type: OscillatorType = "sine") {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.02, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  /** Кот: «мя-а-у» — гласная вверх и вниз. */
  meow() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("meow", 0.6)) return;
    const t = this.now();
    this.vowel(t, 0.16, 520, 760, 0.07, 1500);
    this.vowel(t + 0.15, 0.32, 760, 430, 0.08, 1100);
  }

  /** Тень: тихое жуткое хихиканье «хи-хи-хи» (или громкий хохот после выпада). */
  giggle(loud = false) {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("giggle", 0.8)) return;
    const t = this.now();
    const n = loud ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const at = t + i * (loud ? 0.13 : 0.11);
      const base = (loud ? 260 : 420) - i * (loud ? 14 : 20);
      this.vowel(at, 0.09, base * 1.15, base, loud ? 0.08 : 0.045, loud ? 900 : 1700);
      this.noiseAt(at, 0.06, loud ? 0.05 : 0.03, 2600, 1800, 2);
    }
  }

  /** Босс выдохся: тяжёлое дыхание «ххх… ххх…». */
  pant() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("pant", 1.2)) return;
    const t = this.now();
    for (let i = 0; i < 3; i++) {
      this.noiseAt(t + i * 0.42, 0.24, 0.08, 900, 600, 1.2);
      this.noiseAt(t + i * 0.42 + 0.22, 0.18, 0.05, 700, 500, 1.2);
    }
  }

  /** Зомби лезет из-под земли: глухой толчок и осыпающаяся земля. */
  dirt() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("dirt", 0.15)) return;
    const t = this.now();
    this.tone(t, 0.18, 110, 45, 0.16);
    this.noiseAt(t, 0.45, 0.06, 1200, 300, 0.8, "lowpass");
    this.noiseAt(t + 0.15, 0.25, 0.03, 2500, 1500, 1.5);
  }

  /** Замах босса или прыжок: свист рассекаемого воздуха. */
  whoosh() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("whoosh", 0.25)) return;
    const t = this.now();
    this.noiseAt(t, 0.35, 0.12, 400, 2200, 2.5);
  }

  /** Аптечка: мягкий восходящий перезвон. */
  heal() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("heal", 0.4)) return;
    const t = this.now();
    [523, 659, 784, 1047].forEach((f, i) => this.blip(t + i * 0.07, f, 0.22, this.sfx, 0.045));
    this.noiseAt(t + 0.05, 0.4, 0.015, 6000, 9000, 1.5);
  }

  /** Босс повержен: короткие фанфары. */
  victory() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("victory", 1.5)) return;
    const t = this.now();
    const notes: [number, number, number][] = [[392, 0, 0.12], [523, 0.12, 0.12], [659, 0.24, 0.12], [784, 0.36, 0.45]];
    for (const [f, at, d] of notes) {
      this.tone(t + at, d + 0.05, f, f, 0.07, "square");
      this.tone(t + at, d + 0.05, f * 2, f * 2, 0.025, "triangle");
    }
  }

  /** Голуби и вороны взлетают: хлопанье крыльев. */
  flap() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("flap", 0.5)) return;
    const t = this.now();
    for (let i = 0; i < 6; i++) this.noiseAt(t + i * 0.06 + Math.random() * 0.02, 0.05, 0.05, 1400, 900, 1.5);
  }

  /** Дверь машины захлопнулась. */
  door() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("door", 0.4)) return;
    const t = this.now();
    this.tone(t, 0.12, 180, 70, 0.22);
    this.noiseAt(t, 0.1, 0.08, 1800, 600, 1.2);
    this.blip(t + 0.03, 900, 0.03, this.sfx, 0.03);
  }

  /** Двигатель бульдозера завёлся: чихание стартера и низкий рёв. */
  engineStart() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("engine", 2)) return;
    const t = this.now();
    for (let i = 0; i < 4; i++) this.tone(t + i * 0.12, 0.09, 90, 60, 0.12, "sawtooth");
    this.tone(t + 0.5, 1.1, 55, 95, 0.12, "sawtooth");
    this.noiseAt(t + 0.5, 1.0, 0.05, 300, 500, 1, "lowpass");
  }

  /** Батарейка бластера: щелчок защёлки, потом нарастающий писк заряда. */
  recharge() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("recharge", 0.5)) return;
    const t = this.now();
    this.blip(t, 1400, 0.025, this.sfx, 0.06);
    this.noiseAt(t, 0.05, 0.06, 3000, 2000, 2);
    this.blip(t + 0.42, 900, 0.03, this.sfx, 0.06);
    this.tone(t + 0.5, 0.35, 500, 1900, 0.035, "square");
  }

  wind() {
    this.unlock();
    const t = this.now();
    this.blip(t, 230, 0.05, this.sfx, 0.045);
    this.blip(t + 0.08, 340, 0.09, this.sfx, 0.05);
  }

  select() {
    this.blip(this.now(), 520, 0.05, this.sfx, 0.05);
    this.blip(this.now() + 0.05, 780, 0.08, this.sfx, 0.05);
  }

  /** Удар сердца при низком здоровье: два глухих толчка. */
  heartbeat(strength = 1) {
    if (!this.ctx) return;
    this.thump(52, 0.1 * strength);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (this.ctx === ctx) this.thump(46, 0.07 * strength);
    }, 160);
  }

  /** Щелчок кнопки меню. */
  uiClick() {
    this.unlock();
    this.blip(this.now(), 660, 0.035, this.sfx, 0.035);
  }

  /** Покупка улучшения: звонкий аккорд. */
  uiBuy() {
    this.unlock();
    const t = this.now();
    this.blip(t, 587, 0.09, this.sfx, 0.06);
    this.blip(t + 0.06, 880, 0.1, this.sfx, 0.06);
    this.blip(t + 0.12, 1175, 0.18, this.sfx, 0.07);
    this.noiseBurst(0.05, 0.03, 4200, 2000, 1.2);
  }

  /** Новая ступень серии убийств: восходящий звон, выше с каждой ступенью. */
  comboUp(tier: number) {
    const t = this.now();
    const base = 440 * Math.pow(2, Math.min(6, tier) / 6);
    this.blip(t, base, 0.07, this.sfx, 0.05);
    this.blip(t + 0.05, base * 1.25, 0.07, this.sfx, 0.05);
    this.blip(t + 0.1, base * 1.5, 0.14, this.sfx, 0.06);
  }

  // ───────── Звуки оружия и способностей без своего выстрела (синтез, без файлов) ─────────

  /** Тон с падением частоты: основа для «бум», «пфф», «вжух». */
  private sweep(type: OscillatorType, f0: number, f1: number, dur: number, gain: number, at = 0) {
    if (!this.ctx || !this.sfx) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  /** Шокер: резкий щелчок разряда, гудящее «бззз» с дрожью и россыпь сухих искр-тресков. */
  zap() {
    this.unlock();
    if (!this.ctx || !this.sfx || !this.zGate("zap", 0.09)) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const dur = 0.32;
    // Гул: две «пилы» рядом по частоте бьются друг о друга, громкость рубит квадратная дрожь.
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = o2.type = "sawtooth";
    o1.frequency.setValueAtTime(118, t);
    o2.frequency.setValueAtTime(236 + Math.random() * 14, t);
    o1.frequency.linearRampToValueAtTime(96, t + dur);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 380;
    const chop = ctx.createGain();
    chop.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.type = "square";
    lfo.frequency.value = 34 + Math.random() * 16;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.5;
    lfo.connect(lfoDepth);
    lfoDepth.connect(chop.gain);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.008);
    g.gain.setValueAtTime(0.09, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(hp);
    o2.connect(hp);
    hp.connect(chop);
    chop.connect(g);
    g.connect(this.sfx);
    for (const o of [o1, o2, lfo]) {
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    o1.onended = () => {
      for (const n of [o1, o2, lfo, lfoDepth, hp, chop, g]) n.disconnect();
    };
    // Щелчок разряда и треск искр.
    this.noiseBurst(0.07, 0.2, 7000, 2600, 0.9);
    for (let i = 0; i < 7; i++) this.crackle(t + 0.02 + Math.random() * (dur - 0.05), 0.08 + Math.random() * 0.08);
  }

  /** Одна сухая искра: короткий щелчок высокочастотного шума в момент at. */
  private crackle(at: number, gain: number) {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    if (!this.crackBuf) {
      const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
      this.crackBuf = b;
    }
    const n = ctx.createBufferSource();
    n.buffer = this.crackBuf;
    n.playbackRate.value = 0.7 + Math.random() * 0.8;
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 2500 + Math.random() * 3000;
    const g = ctx.createGain();
    g.gain.value = gain;
    n.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    n.start(at);
    n.onended = () => {
      n.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  /** Плевок зомби: мокрый «пфу» — глухой шум и тон вниз. */
  spit() {
    this.unlock();
    if (!this.zGate("spit", 0.14)) return;
    this.noiseBurst(0.13, 0.07, 1100, 260, 0.9);
    this.sweep("sine", 420 + Math.random() * 80, 130, 0.12, 0.05);
  }

  /** Импульс: тугая волна — низкий удар и свист воздуха. */
  pulseWave() {
    this.unlock();
    this.sweep("sine", 210, 48, 0.4, 0.22);
    this.sweep("triangle", 900, 240, 0.22, 0.05);
    this.noiseBurst(0.32, 0.13, 2600, 260, 0.7);
  }

  /** Огненное кольцо: «вжух» вспыхнувшего пламени, глухой «вумф», гул огня и треск, который затихает. */
  ringFire() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t0 = ctx.currentTime;
    // Вжух: шум, фильтр быстро открывается вверх и закрывается.
    this.fireNoise(t0, 0.75, "lowpass", [
      [0, 180],
      [0.12, 2600],
      [0.75, 300],
    ], [
      [0, 0.0001],
      [0.05, 0.42],
      [0.75, 0.0001],
    ]);
    // Вумф: низкий удар воздуха.
    this.sweep("sine", 130, 38, 0.55, 0.3);
    // Гул пламени: низкий шум с дрожью, держится и тихо гаснет.
    this.fireNoise(t0 + 0.05, 1.7, "bandpass", [
      [0, 520],
      [1.7, 260],
    ], [
      [0, 0.0001],
      [0.2, 0.2],
      [0.9, 0.12],
      [1.7, 0.0001],
    ], 0.6, 7);
    // Треск: короткие щелчки углей, всё реже.
    for (let i = 0; i < 22; i++) {
      const at = t0 + 0.08 + Math.pow(Math.random(), 1.6) * 1.5;
      const vol = 0.05 + Math.random() * 0.11 * (1 - (at - t0) / 1.8);
      this.fireNoise(at, 0.018 + Math.random() * 0.03, "highpass", [[0, 1800 + Math.random() * 2600]], [
        [0, vol],
        [0.04, 0.0001],
      ]);
    }
  }

  /** Шум огня: фильтр и громкость по точкам [время, значение] от начала t. tremolo — дрожание пламени (Гц). */
  private fireNoise(t: number, dur: number, type: BiquadFilterType, freq: [number, number][], gain: [number, number][], q = 0.8, tremolo = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const n = this.noiseSrc();
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq[0]![1], t);
    for (const [dt, v] of freq.slice(1)) f.frequency.exponentialRampToValueAtTime(Math.max(40, v), t + dt);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, gain[0]![1]), t);
    for (const [dt, v] of gain.slice(1)) g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t + dt);
    n.connect(f);
    f.connect(g);
    let lfo: OscillatorNode | null = null;
    let lfoG: GainNode | null = null;
    let trem: GainNode | null = null;
    if (tremolo > 0) {
      trem = ctx.createGain();
      trem.gain.value = 0.75;
      lfo = ctx.createOscillator();
      lfo.frequency.value = tremolo;
      lfoG = ctx.createGain();
      lfoG.gain.value = 0.25;
      lfo.connect(lfoG);
      lfoG.connect(trem.gain);
      g.connect(trem);
      trem.connect(this.sfx);
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
    } else g.connect(this.sfx);
    // С разного места шума: иначе все щелчки звучат одинаково.
    n.start(t, Math.random() * 2.5);
    n.stop(t + dur + 0.05);
    n.onended = () => {
      n.disconnect();
      f.disconnect();
      g.disconnect();
      trem?.disconnect();
      lfo?.disconnect();
      lfoG?.disconnect();
    };
  }

  /** Ульта: удар о землю — тяжёлый взрыв, гул земли и треск камня. */
  slam() {
    this.unlock();
    this.explode(true);
    this.sweep("sine", 70, 26, 0.9, 0.32);
    this.noiseBurst(0.5, 0.14, 420, 60, 0.4);
    this.noiseBurst(0.2, 0.06, 3200, 900, 1.2);
  }

  // ───────── Вертолёт и машина: постоянные звуки, громкость и обороты задаёт игра каждый кадр ─────────
  private heli: { g: GainNode; rate: AudioParam; whine: AudioParam; lp: AudioParam } | null = null;
  private car: { g: GainNode; f1: AudioParam; f2: AudioParam; lp: AudioParam } | null = null;

  /** level 0..1 — громкость, spin 0..1 — обороты винта. */
  setHeli(level: number, spin: number) {
    if (!this.ctx || !this.sfx) return;
    const want = this.held || this.muted ? 0 : Math.max(0, Math.min(1, level));
    if (!this.heli) {
      if (want <= 0) return;
      const ctx = this.ctx;
      // «Чоп-чоп»: шум сквозь низкий фильтр, громкость бьёт пилой с частотой лопастей (резкий удар, спад).
      const src = this.noiseSrc();
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      lp.Q.value = 1.4;
      const chop = ctx.createGain();
      chop.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.type = "sawtooth";
      lfo.frequency.value = 11;
      const depth = ctx.createGain();
      depth.gain.value = -0.5;
      lfo.connect(depth);
      depth.connect(chop.gain);
      src.connect(lp);
      lp.connect(chop);
      // Низкий удар каждой лопасти и вой турбины.
      const thump = ctx.createOscillator();
      thump.type = "sine";
      thump.frequency.value = 62;
      const thumpG = ctx.createGain();
      thumpG.gain.value = 0.55;
      thump.connect(thumpG);
      thumpG.connect(chop);
      const whine = ctx.createOscillator();
      whine.type = "sawtooth";
      whine.frequency.value = 900;
      const wbp = ctx.createBiquadFilter();
      wbp.type = "bandpass";
      wbp.frequency.value = 1800;
      wbp.Q.value = 6;
      const wg = ctx.createGain();
      wg.gain.value = 0.05;
      whine.connect(wbp);
      wbp.connect(wg);
      const g = ctx.createGain();
      g.gain.value = 0;
      chop.connect(g);
      wg.connect(g);
      g.connect(this.sfx);
      src.start();
      lfo.start();
      thump.start();
      whine.start();
      this.heli = { g, rate: lfo.frequency, whine: whine.frequency, lp: lp.frequency };
    }
    const t = this.ctx.currentTime;
    const sp = Math.max(0, Math.min(1, spin));
    this.heli.g.gain.setTargetAtTime(want * 0.42, t, 0.15);
    this.heli.rate.setTargetAtTime(4 + sp * 8, t, 0.4);
    this.heli.whine.setTargetAtTime(500 + sp * 500, t, 0.5);
    this.heli.lp.setTargetAtTime(260 + sp * 260, t, 0.4);
  }

  /** level 0..1 — громкость, rpm 0..1 — обороты мотора (0 — холостой ход). */
  setCar(level: number, rpm: number) {
    if (!this.ctx || !this.sfx) return;
    const want = this.held || this.muted ? 0 : Math.max(0, Math.min(1, level));
    if (!this.car) {
      if (want <= 0) return;
      const ctx = this.ctx;
      // Мотор: две пилы (основной тон и октава) сквозь низкий фильтр, тарахтение — дрожанием громкости.
      const o1 = ctx.createOscillator();
      o1.type = "sawtooth";
      o1.frequency.value = 38;
      const o2 = ctx.createOscillator();
      o2.type = "square";
      o2.frequency.value = 76;
      const o2g = ctx.createGain();
      o2g.gain.value = 0.35;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 260;
      lp.Q.value = 2;
      const rumble = ctx.createGain();
      rumble.gain.value = 0.7;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 17;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 0.25;
      lfo.connect(lfoG);
      lfoG.connect(rumble.gain);
      o1.connect(lp);
      o2.connect(o2g);
      o2g.connect(lp);
      lp.connect(rumble);
      // Шорох шин и выхлопа.
      const src = this.noiseSrc();
      const nlp = ctx.createBiquadFilter();
      nlp.type = "lowpass";
      nlp.frequency.value = 700;
      const ng = ctx.createGain();
      ng.gain.value = 0.12;
      src.connect(nlp);
      nlp.connect(ng);
      const g = ctx.createGain();
      g.gain.value = 0;
      rumble.connect(g);
      ng.connect(g);
      g.connect(this.sfx);
      o1.start();
      o2.start();
      lfo.start();
      src.start();
      this.car = { g, f1: o1.frequency, f2: o2.frequency, lp: lp.frequency };
    }
    const t = this.ctx.currentTime;
    const r = Math.max(0, Math.min(1, rpm));
    this.car.g.gain.setTargetAtTime(want * 0.36, t, 0.12);
    this.car.f1.setTargetAtTime(34 + r * 56, t, 0.25);
    this.car.f2.setTargetAtTime(68 + r * 112, t, 0.25);
    this.car.lp.setTargetAtTime(220 + r * 520, t, 0.25);
  }

  private flameG: GainNode | null = null;
  private flameLevel = 0;

  /** Огнемёт: непрерывный рёв пламени, пока струя горит (level 0..1). */
  setFlame(level: number) {
    if (!this.ctx || !this.sfx) return;
    const want = this.held || this.muted ? 0 : Math.max(0, Math.min(1, level));
    if (!this.flameG) {
      if (want <= 0) return;
      const ctx = this.ctx;
      // Шум в две полосы: низкий гул факела и шипение газа, гул «дышит» медленной волной.
      const src = this.noiseSrc();
      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 620;
      const hiss = ctx.createBiquadFilter();
      hiss.type = "bandpass";
      hiss.frequency.value = 2600;
      hiss.Q.value = 0.8;
      const hissG = ctx.createGain();
      hissG.gain.value = 0.25;
      const wob = ctx.createOscillator();
      const wobG = ctx.createGain();
      wob.frequency.value = 7;
      wobG.gain.value = 140;
      wob.connect(wobG);
      wobG.connect(low.frequency);
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(low);
      src.connect(hiss);
      hiss.connect(hissG);
      low.connect(g);
      hissG.connect(g);
      g.connect(this.sfx);
      src.start();
      wob.start();
      this.flameG = g;
    }
    if (Math.abs(want - this.flameLevel) < 0.02) return;
    this.flameLevel = want;
    const t = this.ctx.currentTime;
    this.flameG.gain.cancelScheduledValues(t);
    this.flameG.gain.setTargetAtTime(want * 0.34, t, want > 0 ? 0.04 : 0.12);
  }

  private now() {
    return this.ctx?.currentTime ?? 0;
  }

  private pulse(t: number, freq: number, dur: number) {
    if (!this.ctx || !this.music) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.music);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  private pad(t: number, freq: number, dur: number) {
    if (!this.ctx || !this.music) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(freq, t);
    f.type = "lowpass";
    f.frequency.setValueAtTime(280, t);
    f.frequency.linearRampToValueAtTime(520, t + dur * 0.4);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.035, t + 0.08);
    g.gain.linearRampToValueAtTime(0.001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.music);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  private gtaGun(crack: number, crackF: number, body: number, bodyDur: number, gain: number, tail: number) {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;
    const n = ctx.createBufferSource();
    const len = Math.max(1, Math.floor(ctx.sampleRate * crack));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 0.6);
      data[i] = Math.tanh((Math.random() * 2 - 1) * 4) * env;
    }
    n.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = crackF;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gain, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + crack);
    n.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfx);
    n.start(t);
    n.onended = () => {
      n.disconnect();
      hp.disconnect();
      ng.disconnect();
    };

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(body * jitter, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + bodyDur);
    og.gain.setValueAtTime(gain * 0.9, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + bodyDur);
    osc.connect(og);
    og.connect(this.sfx);
    osc.start(t);
    osc.stop(t + bodyDur + 0.02);
    osc.onended = () => {
      osc.disconnect();
      og.disconnect();
    };

    const mid = ctx.createOscillator();
    const mf = ctx.createBiquadFilter();
    const mg = ctx.createGain();
    mid.type = "triangle";
    mid.frequency.setValueAtTime(380 * jitter, t);
    mid.frequency.exponentialRampToValueAtTime(110, t + Math.max(0.03, bodyDur * 0.55));
    mf.type = "lowpass";
    mf.frequency.value = 1100;
    mg.gain.setValueAtTime(gain * 0.28, t);
    mg.gain.exponentialRampToValueAtTime(0.001, t + Math.min(0.06, bodyDur));
    mid.connect(mf);
    mf.connect(mg);
    mg.connect(this.sfx);
    mid.start(t);
    mid.stop(t + 0.08);
    mid.onended = () => {
      mid.disconnect();
      mf.disconnect();
      mg.disconnect();
    };

    if (tail > 0.012) {
      const delay = ctx.createDelay();
      const df = ctx.createBiquadFilter();
      const dg = ctx.createGain();
      delay.delayTime.value = 0.04 + Math.random() * 0.02;
      df.type = "lowpass";
      df.frequency.value = 1600;
      dg.gain.value = tail;
      ng.connect(delay);
      delay.connect(df);
      df.connect(dg);
      dg.connect(this.sfx);
    }
  }

  private blip(t: number, freq: number, dur: number, bus: GainNode | null, gain = 0.07) {
    if (!this.ctx || !bus) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.7, t + dur);
    o.detune.setValueAtTime((Math.random() * 2 - 1) * 18, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  private hat(t: number, gain: number, _beat: number) {
    if (!this.ctx || !this.music) return;
    if (!this.noiseBuf) this.noiseSrc();
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 7000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.05 * gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(f);
    f.connect(g);
    g.connect(this.music);
    src.start(t, Math.random() * 0.5, 0.06);
    src.onended = () => {
      src.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  private snare(t: number) {
    if (!this.ctx || !this.music) return;
    if (!this.noiseBuf) this.noiseSrc();
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1800;
    f.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(f);
    f.connect(g);
    g.connect(this.music);
    src.start(t, Math.random() * 0.5, 0.16);
    src.onended = () => {
      src.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  private kick(t: number, gain: number) {
    if (!this.ctx || !this.music) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.32 * gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g);
    g.connect(this.music);
    o.start(t);
    o.stop(t + 0.26);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  private thump(freq: number, dur: number) {
    if (!this.ctx || !this.sfx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.4, t + dur);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  private crackBuf: AudioBuffer | null = null;

  private noiseBurst(dur: number, gain: number, startF: number, endF: number, q: number) {
    if (!this.ctx || !this.sfx) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    n.buffer = buffer;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(startF, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, endF), t + dur);
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    n.start(t);
    n.stop(t + dur + 0.02);
    n.onended = () => {
      n.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }
}
