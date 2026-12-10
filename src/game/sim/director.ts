import { roadAt } from "../city";
import { stageDef, STAGE_COUNT } from "../stages";
import { GEAR_TIME, INTRO_CRATE_DX, PLAYER_R, RADIO_TIME, type SimEvent } from "./shared";
import type { EnemyKind } from "../types";
import type { Sim } from "./core";

// Директор волн: темп, подсказки, сюжетные реплики
export const directorMethods = {

  stepDirector(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.attract) {
      this.spawnAcc += dt;
      while (this.spawnAcc >= 0.7) {
        this.spawnAcc -= 0.7;
        if (this.aliveEnemies() >= 12) break;
        this.spawnEnemy(this.rng() < 0.7 ? "wisp" : "dart", false);
      }
      if (this.player.time >= this.nextApe) {
        let has = false;
        for (const e of this.enemies) if (e.alive && e.kind === "ape") has = true;
        if (!has) this.spawnEnemy("ape", false);
        this.nextApe += 48;
      }
      return;
    }

    if (this.bossRetry > 0) this.bossRetry = Math.max(0, this.bossRetry - dt);

    const def = stageDef(this.stageN);
    if (this.eclipseT <= 0) this.biome = def.biome;
    this.stageT += dt;
    if (this.arrival) {
      this.stepArrival(dt, events);
      return;
    }

    if (this.phase === "clear") {
      if (this.heli) {
        this.stepHeli(dt, events);
        return;
      }
      if (this.cleared) {
        this.shipHold -= dt;
        if (this.shipHold <= 0) {
          this.frozen = true;
          events.push({ type: "gameover", stats: this.stats() });
        }
        return;
      }
      this.phase = "wave";
      this.restT = 0;
      this.stageT = 0;
      this.spawnAcc = 0.62;
      const title = this.waveTitle(this.stageN);
      if (title) {
        this.banner = title;
        this.bannerT = 2.8;
      }
    }

    if (this.phase === "warn") {
      if (this.bossRetry > 0) return;
      if (!this.beginFinal(events)) this.bossMissed();
      return;
    }

    if (this.phase === "boss") {
      if (!this.bossAlive) {
        if (this.stageN >= STAGE_COUNT) {
          this.cleared = true;
          this.finishGrade();
          this.bossKills += 1;
          this.phase = "clear";
          this.stageT = 0;
          this.tele = null;
          this.bossName = null;
          this.shipHold = 1.8;
        } else if (this.stageN === STAGE_COUNT - 1) {
          this.bossKills += 1;
          this.phase = "clear";
          this.stageT = 0;
          this.tele = null;
          this.bossName = null;
          this.beginHeli();
        } else {
          this.bossName = null;
          this.nextWave(events);
        }
      }
      return;
    }

    if (this.intro > 0) {
      this.stepIntro(dt, events);
      return;
    }

    this.nextHeart -= dt;
    if (this.nextHeart <= 0 && this.phase === "wave") {
      this.spawnHeart();
      this.nextHeart = (52 + this.rng() * 36) * this.runMul().heart;
    }
    this.nextMg -= dt;
    if (this.nextMg <= 0 && this.phase === "wave") {
      this.spawnMg(this.player.x, this.player.y);
      // Оружие на земле теперь главный способ стрелять мощнее — появляется часто.
      this.nextMg = 24 + this.rng() * 14;
    }
    this.nextPrize -= dt;
    if (this.nextPrize <= 0 && this.phase === "wave" && this.stageT > 8) {
      let hasPrize = false;
      for (const e of this.enemies) {
        if (e.alive && e.prize) {
          hasPrize = true;
          break;
        }
      }
      if (!hasPrize && this.waveSpawned < this.waveBudget - 2) this.spawnPrize();
      this.nextPrize = (24 + this.rng() * 16) * this.runMul().prize;
    }

    if (this.phase !== "wave") return;
    if (this.exitWalk > 0) return;
    this.stepObjective(dt, events);
    if (this.street) {
      const moving = Math.hypot(this.player.vx, this.player.vy) > 36;
      this.stillT = moving ? Math.max(0, this.stillT - dt * 2.2) : Math.min(2.4, this.stillT + dt);
    } else this.stillT = 0;
    if ((!this.indoors || this.street || this.tunnel) && this.player.time >= this.nextApe) {
      let hasApe = false;
      for (const e of this.enemies) {
        if (e.alive && e.kind === "ape") {
          hasApe = true;
          break;
        }
      }
      if (!hasApe) {
        this.spawnEnemy("ape", false);
        events.push({ type: "sfx", name: "ape" });
      }
      this.nextApe = this.player.time + 42 + this.rng() * 22;
    }
    if (this.convoy) {
      this.stepConvoy(dt, events);
      return;
    }
    if (this.tunnel && this.tunnelHold > 0) {
      this.stepTunnelHold(dt, events);
      return;
    }
    if (this.waveSpawned >= this.waveBudget && this.fieldClear()) {
      for (const e of this.enemies) if (e.alive && e.bits === 1) e.alive = false;
      if (this.street) {
        if (this.stageN < 2) {
          // Передышка перед второй волной: лечение и сброс способностей, как между остальными уровнями.
          this.restoreCrew();
          this.startWave(2);
          return;
        }
        if (!this.ending) this.startGetaway();
        if (this.ending) this.stepGetaway(dt, events);
        else this.startWave(3);
        return;
      }
      if (this.tunnel) {
        if (this.tunnelHold < 0) {
          this.startTunnelHold(events);
          return;
        }
        if (this.tunnelHold === 0) {
          this.beginTunnelLeave();
          return;
        }
      }
      if (this.indoors) {
        if (this.stageN < 6) {
          this.startWave(6);
          return;
        }
        this.holdDoor(dt, events);
        return;
      }
      const out = this.stageN - 6;
      if (out < 1) {
        this.nextWave(events);
        return;
      }
      if (this.bossRetry > 0) return;
      const came = this.stageN >= STAGE_COUNT ? this.beginFinal(events) : this.beginStageBoss(events);
      if (!came) this.bossMissed();
      return;
    }
    const scaleN = this.fightN();
    const band = ((scaleN - 1) % 5) + 1;
    const early = scaleN === 1 && this.stageT < 4;
    const opening = this.street && this.stageN <= 1 && this.stageT < 2.5;
    const bunker = this.indoors && !this.street && !this.tunnel;
    const packed = this.street ? this.stageN >= 2 : this.stageN >= 6;
    // Вторая уличная волна разгоняется плавно: первые 12 с — по одному, потом парами.
    const ramp = this.street && this.stageN === 2 && this.stageT < 12;
    const rate = this.tunnel ? 0.42 : bunker ? (this.stageN >= 6 ? 0.32 : 0.4) : this.indoors ? (packed ? (this.street ? (ramp ? 0.85 : 0.78) : 0.7) : 0.95) : early ? 0.32 : band === 1 ? 0.46 : band === 2 ? 0.5 : band === 3 ? 0.42 : band === 4 ? 0.36 : 0.32;
    const burst = this.tunnel ? 2 : bunker ? 3 : this.indoors ? (packed && !ramp ? 2 : 1) : (early ? 1 : band === 1 ? 2 : band >= 4 ? 3 : 2) * 2;
    if (opening) this.spawnAcc = 0;
    else this.spawnAcc += dt;
    let alive = this.aliveEnemies();
    this.countSpawn = true;
    while (!opening && this.spawnAcc >= rate && this.waveSpawned < this.waveBudget) {
      this.spawnAcc -= rate;
      if (alive >= this.enemyCap) break;
      for (let i = 0; i < burst && this.waveSpawned < this.waveBudget; i++) {
        if (this.spawnEnemy(this.pickKind(this.stageT), false)) alive++;
      }
    }
    this.countSpawn = false;
  },


  /**
   * Предыстория прямо в игре. Солдат на блокпосту уже нет, у дороги лежит их дробовик.
   * Герой подбирает его, ловит по рации сообщение об эвакуации — и тут приходят зомби.
   */
  beginIntro(this: Sim): void {
    this.intro = 0;
    this.introT = 0;
    this.introCrate = null;
    const road = this.city?.roads[this.city.main];
    const slot = this.drops.find((d) => !d.alive);
    if (!road || !slot || this.attract) return;
    const p = this.player;
    // Герой выходит из подъезда дома у начала главной улицы (верхний ряд домов, ближайший к дороге).
    const top = roadAt(road, 0);
    let home: { x: number; y: number; w: number; d: number } | null = null;
    for (const b of this.city?.blocks ?? []) {
      if (b.side !== 0) continue;
      const gap = Math.abs(b.x - top.x) - b.w / 2;
      if (gap < road.w / 2 + 10) continue; // дом не должен стоять на дороге
      if (!home || gap < Math.abs(home.x - top.x) - home.w / 2) home = b;
    }
    if (home) {
      const door = this.clampBox(home.x, home.y + home.d / 2 + 6, PLAYER_R + 8);
      p.x = door.x;
      p.y = door.y;
      this.clearOfHouses(p);
    }
    p.vx = 0;
    p.vy = 0;
    p.facing = Math.PI / 2;
    // Ящик лежит дальше по дороге, за перекрёстком: по пути игрок осваивает бег и рывок.
    let s0 = 0;
    let bd = 1e9;
    for (let s = 0; s < road.len; s += 8) {
      const c = roadAt(road, s);
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bd) {
        bd = d;
        s0 = s;
      }
    }
    const c = roadAt(road, Math.min(road.len - 40, Math.max(s0 + 830, 1000)));
    const side = road.w * -0.1;
    const spot = this.clampBox(c.x - c.ty * side, c.y + c.tx * side, 30);
    slot.alive = true;
    slot.kind = "lance";
    slot.x = spot.x;
    slot.y = spot.y;
    this.introCrate = { x: spot.x, y: spot.y };
    // Пока герой идёт к ящику, вокруг тихо: первые зомби появятся после рации.
    for (const e of this.enemies) if (e.alive && !e.boss) e.alive = false;
    this.waveSpawned = 0;
    // Сначала герой сам делает пару шагов из подъезда.
    this.intro = 5;
  },


  stepIntro(this: Sim, dt: number, events: SimEvent[]): void {
    this.introT += dt;
    const p = this.player;
    if (this.intro === 5) {
      // Выходит из подъезда: несколько шагов вниз, управление ещё не у игрока.
      const v = 120;
      const to = this.clampBox(p.x, p.y + v * dt, PLAYER_R + 8);
      p.x = to.x;
      p.y = to.y;
      p.vx = 0;
      p.vy = v;
      p.animT += dt * 16;
      if (this.introT >= 0.7) {
        p.vy = 0;
        this.intro = 1;
        this.introT = 0;
        this.banner = "БЕЗ ОРУЖИЯ НЕ ВЫЖИТЬ. ИДИ ПО ДОРОГЕ";
        this.bannerT = 2.6;
      }
      return;
    }
    if (this.intro === 1 && this.introT > 2.5 && this.introT - dt <= 2.5) {
      // Подсказка про рывок, пока вокруг тихо и можно попробовать.
      this.banner = "РЫВОК — ДВОЙНОЙ ТАП ИЛИ ПРОБЕЛ";
      this.bannerT = 2.6;
    }
    if (this.intro === 1) {
      const lying = this.drops.some((d) => d.alive && d.kind === "lance");
      if (!lying || this.introT > 45) {
        // Дошёл до ящика: встаёт слева от него и переодевается.
        const c = this.introCrate;
        if (c && lying === false) {
          p.x = c.x - INTRO_CRATE_DX;
          p.y = c.y;
        }
        for (const d of this.drops) if (d.alive && d.kind === "lance") d.alive = false;
        if (!this.weapons.some((w) => w.id === "lance")) this.grantGun("lance");
        p.vx = 0;
        p.vy = 0;
        p.facing = Math.PI / 2;
        this.introHold = { x: p.x, y: p.y };
        p.iframes = Math.max(p.iframes, GEAR_TIME + 0.5);
        this.intro = 4;
        this.introT = 0;
        events.push({ type: "sfx", name: "toss" });
      } else if (this.introT > 12 && Math.floor(this.introT) % 8 === 1 && this.bannerT <= 0) {
        // Напоминание, если герой не идёт к ящику.
        this.banner = "ИДИ ПО ДОРОГЕ — ТАМ ЯЩИК";
        this.bannerT = 2.4;
      }
      return;
    }
    if (this.intro === 4 || this.intro === 3) {
      // Стоит на месте: никакой инерции после бега.
      p.x = this.introHold.x;
      p.y = this.introHold.y;
      p.cruise = 0;
    }
    if (this.intro === 4) {
      p.vx = 0;
      p.vy = 0;
      if (this.introT >= GEAR_TIME) {
        this.intro = 2;
        this.introT = 0;
        this.banner = "ИМ УЖЕ НЕ НУЖНО. МНЕ — ПРИГОДИТСЯ";
        this.bannerT = 2.4;
        this.burst(p.x, p.y - 20, 10, 200, 190, 160, 0.5, 110);
        this.heroDo("reload", 0.9);
      }
      return;
    }
    if (this.intro === 2 && this.introT >= 1.8) {
      this.intro = 3;
      this.introT = 0;
      this.banner = "РАЦИЯ: «ЭВАКУАЦИЯ ИЗ БУНКЕРА!»";
      this.bannerT = RADIO_TIME;
      p.vx = 0;
      p.vy = 0;
      p.facing = Math.PI / 2;
      events.push({ type: "sfx", name: "stagger" });
      return;
    }
    if (this.intro === 3) {
      p.vx = 0;
      p.vy = 0;
    }
    if (this.intro === 3 && this.introT >= RADIO_TIME) {
      this.intro = 0;
      this.introT = 0;
      this.stageT = 2.5; // без второй паузы на старте
      this.spawnAcc = 0;
      this.nextMg = Math.max(this.nextMg, 24);
      this.nextPrize = Math.max(this.nextPrize, 20);
      this.nextApe = Math.max(this.nextApe, this.player.time + 28);
      this.banner = "ОНИ ИДУТ!";
      this.bannerT = 1.8;
      events.push({ type: "sfx", name: "zgroan", vol: 0.9, big: true });
    }
  },


  fightN(this: Sim): number {
    if (this.street || this.tunnel) return Math.max(1, this.street ? this.stageN : 1);
    if (this.indoors) return Math.max(1, this.stageN - 4);
    return Math.max(1, this.stageN - 6);
  },


  waveTitle(n: number): string {
    return stageDef(n).name.ru;
  },


  /** Туннель зачищен, но мотор глохнет: держаться, пока машина заводится. Зомби лезут с обоих концов. */
  startTunnelHold(this: Sim, events: SimEvent[]): void {
    const max = 26;
    this.tunnelHold = max;
    this.tunnelHoldMax = max;
    this.tunnelRushT = 9;
    this.banner = "МОТОР ЗАГЛОХ — ПРИКРОЙ МАШИНУ!";
    this.bannerT = 2.6;
    this.kick(2, 3);
    this.spawnAcc = 0;
    events.push({ type: "sfx", name: "stagger" });
  },


  stepTunnelHold(this: Sim, dt: number, events: SimEvent[]): void {
    // Мотор заводится, только пока герой прикрывает машину.
    const car = this.tunnelCar;
    const p = this.player;
    this.tunnelGuard = !car || Math.hypot(p.x - car.x, p.y - car.y) < 170;
    if (this.tunnelGuard) this.tunnelHold = Math.max(0, this.tunnelHold - dt);
    if (this.tunnelHold === 0) {
      // Машина завелась — остальные зомби не успевают.
      this.banner = "МАШИНА ЗАВЕЛАСЬ!";
      this.bannerT = 1.8;
      events.push({ type: "sfx", name: "levelup" });
      this.beginTunnelLeave();
      return;
    }
    // Ровный поток с обоих концов, ближе к концу — гуще.
    const k = 1 - this.tunnelHold / this.tunnelHoldMax;
    const rate = 0.85 - k * 0.35;
    this.spawnAcc += dt;
    while (this.spawnAcc >= rate) {
      this.spawnAcc -= rate;
      if (this.aliveEnemies() >= Math.min(this.enemyCap, 26)) break;
      this.tunnelSpawn(this.pickKind(this.stageT));
    }
    // Прорыв: пачка бегунов с выезда, за спиной у героя.
    this.tunnelRushT -= dt;
    if (this.tunnelRushT <= 0) {
      this.tunnelRushT = 8.5;
      this.banner = "ПРОРЫВ С ВЫЕЗДА!";
      this.bannerT = 1.6;
      events.push({ type: "sfx", name: "zgroan", vol: 0.8, big: true });
      for (let i = 0; i < 5 + Math.floor(k * 4); i++) this.tunnelSpawn(i % 3 === 0 ? "brute" : "dart");
    }
  },


  /** Зомби в туннеле: всегда снизу, со стороны въезда (наверху завал). */
  tunnelSpawn(this: Sim, kind: EnemyKind): void {
    this.spawnEnemy(kind, false, this.tunnelSpot(), false, true);
  },


  bossMissed(this: Sim): void {
    this.phase = "wave";
    this.bossAlive = false;
    this.bossName = null;
    this.banner = "БОСС НЕ ВЫШЕЛ";
    this.bannerT = 2.2;
    this.bossRetry = 1.6;
  },


  storyLine(): string {
    return "";
  },
};

export type DirectorApi = typeof directorMethods;
