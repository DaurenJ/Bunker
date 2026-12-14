import { roadAt } from "../city";
import { stageDef, STAGE_COUNT } from "../stages";
import { BRIDGE_GAP0, BRIDGE_GAP1, BRIDGE_HW, BRIDGE_X, BRIDGE_Y0, GEAR_TIME, INTRO_CRATE_DX, RADIO_TIME, TUNNEL_PARKED, TUNNEL_JAM, TUNNEL_PILE, DOZER_X, DOZER_Y, DOZER_START_TIME, DOZER_STOP_Y, type SimEvent } from "./shared";
import type { EnemyKind } from "../types";
import type { Sim } from "./core";

// Директор волн: темп, подсказки, сюжетные реплики
/** Сколько секунд закладывать заряд под мост и сколько горит фитиль. */
const BRIDGE_PLANT_TIME = 2.6;
const BRIDGE_FUSE = 2.2;

/** Сколько секунд менять колесо, сливать и заливать бензин. */
const PARK_FIX_TIME = 4;
const SIPHON_TIME = 3;
const POUR_TIME = 1.6;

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
        this.storyBossDown();
        // Герой радуется победе (длительность — как у анимации herowin).
        this.winT = 1.8;
        events.push({ type: "sfx", name: "victory" });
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
    // Пока идёт бой с боссом посреди уровня, обезьяна не приходит: две угрозы сразу — перебор (по прогонам бота).
    if (this.sideBoss && this.player.time >= this.nextApe) this.nextApe = this.player.time + 8;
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
    // Остров: взрываем мост, по которому идут зомби.
    if (this.bridgePhase > 0) {
      this.stepBridge(dt, events);
      return;
    }
    // Город: меняем колесо у машины на парковке, пока лезут зомби.
    if (this.street && this.parkFix >= 0 && this.parkFix < 1 && !this.ending) {
      this.stepParkFix(dt, events);
      return;
    }
    // Отъезд из города уже начался — доигрываем его, что бы ни бегало вокруг (раньше живая обезьяна замораживала затемнение).
    if (this.street && this.ending) {
      this.stepGetaway(dt, events);
      return;
    }
    if (this.waveSpawned >= this.waveBudget && this.fieldClear()) {
      for (const e of this.enemies) if (e.alive && (e.bits === 1 || e.kind === "ape")) e.alive = false;
      if (this.street) {
        if (this.stageN < 2) {
          // Передышка перед второй волной: лечение и сброс способностей, как между остальными уровнями.
          this.restoreCrew();
          this.startWave(2);
          return;
        }
        // Под конец города — Вожак со стаей: швыряет зомби в героя. Пока жив — к машине не уйти.
        if (!this.ending && this.cityBoss === 0) {
          this.cityBoss = 1;
          if (this.spawnSideBoss("elite", "Вожак", 0.2)) return;
        }
        if (this.cityBoss === 1) {
          if (this.sideBoss && this.sideBoss.alive) return;
          this.cityBoss = 2;
        }
        // Перед отъездом машину надо починить: пробито колесо.
        if (!this.ending && this.parkFix < 0) {
          this.startParkFix(events);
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
      if (stageDef(this.stageN).noBoss) {
        this.nextWave(events);
        return;
      }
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
    // Ближайшая к герою точка дороги — и дробовик чуть дальше по ней, посреди блокпоста.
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
    const c = roadAt(road, Math.min(road.len - 40, Math.max(s0 + 190, 340)));
    const side = road.w * -0.1;
    const spot = this.clampBox(c.x - c.ty * side, c.y + c.tx * side, 30);
    slot.alive = true;
    slot.kind = "lance";
    slot.x = spot.x;
    slot.y = spot.y;
    this.introCrate = { x: spot.x, y: spot.y };
    p.facing = Math.atan2(spot.y - p.y, spot.x - p.x);
    // Пока герой не надел каску и не взял оружие, зомби нет: первые придут после рации.
    for (const e of this.enemies) if (e.alive && !e.boss) e.alive = false;
    this.waveSpawned = 0;
    this.intro = 1;
    this.banner = "БЛОКПОСТ ПУСТ. ОБЫЩИ ЯЩИК";
    this.bannerT = 2.6;
  },


  stepIntro(this: Sim, dt: number, events: SimEvent[]): void {
    this.introT += dt;
    const p = this.player;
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
      } else if (this.introT > 9 && Math.floor(this.introT) % 8 === 1 && this.bannerT <= 0) {
        // Напоминание, если герой не идёт к ящику.
        this.banner = "ЯЩИК — ДАЛЬШЕ ПО ДОРОГЕ";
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
      this.introHold = { x: p.x, y: p.y };
      this.storyEvent("radio1");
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
      // Первым выходит бывший солдат с блокпоста.
      const ang = this.rng() * Math.PI * 2;
      const first = this.spawnEnemy("wisp", false, this.clampBox(p.x + Math.cos(ang) * 330, p.y + Math.abs(Math.sin(ang)) * 330, 40));
      if (first) {
        first.army = true;
        this.clearOfHouses(first);
      }
      this.storyEvent("soldier");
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


  /** Приехали на остров: по мосту следом идут зомби — заложить заряд у моста и обрушить его. */
  startBridge(this: Sim, events: SimEvent[]): void {
    this.bridgePhase = 1;
    this.bridgeFix = 0;
    this.bridgeFuse = 0;
    this.spawnAcc = 0;
    this.banner = "ЗОМБИ ИДУТ ПО МОСТУ — ВЗОРВИ ЕГО!";
    this.bannerT = 2.6;
    events.push({ type: "sfx", name: "zgroan", vol: 0.9, big: true });
    // Первая пачка уже на мосту.
    for (let i = 0; i < 4; i++) this.bridgeZombie(BRIDGE_Y0 + 260 + i * 70);
  },


  /** Зомби на мосту (идёт к острову). */
  bridgeZombie(this: Sim, y: number): void {
    const kind = this.rng() < 0.3 ? "dart" : this.rng() < 0.15 ? "brute" : "wisp";
    const e = this.spawnEnemy(kind, false);
    if (!e) return;
    e.x = BRIDGE_X + (this.rng() - 0.5) * BRIDGE_HW * 1.2;
    e.y = y;
    e.bridge = true;
  },


  stepBridge(this: Sim, dt: number, events: SimEvent[]): void {
    const p = this.player;
    const at = { x: BRIDGE_X, y: BRIDGE_Y0 - 10 };
    if (this.bridgePhase === 1) {
      const near = p.alive && !p.dying && Math.hypot(p.x - at.x, p.y - at.y) < 110;
      if (near) this.bridgeFix = Math.min(1, this.bridgeFix + dt / BRIDGE_PLANT_TIME);
      this.task = { x: at.x, y: at.y, prog: this.bridgeFix, carry: false };
      if (this.bridgeFix >= 1) {
        this.bridgePhase = 2;
        this.bridgeFuse = BRIDGE_FUSE;
        this.task = null;
        this.banner = "ЗАРЯД ЗАЛОЖЕН — ОТХОДИ!";
        this.bannerT = 2;
        events.push({ type: "sfx", name: "toss" });
      }
    } else {
      this.bridgeFuse -= dt;
      // Искры фитиля у основания моста.
      if (this.rng() < dt * 30) this.burst(at.x + (this.rng() - 0.5) * 30, at.y + 40, 1, 255, 200, 90, 0.25, 80);
      if (this.bridgeFuse <= 0) {
        this.collapseBridge(events);
        return;
      }
    }
    // Поток по мосту, а по острову уже бродят свои.
    this.spawnAcc += dt;
    while (this.spawnAcc >= 0.75) {
      this.spawnAcc -= 0.75;
      if (this.aliveEnemies() >= 18) break;
      if (this.rng() < 0.75) this.bridgeZombie(BRIDGE_Y0 + 700 + this.rng() * 200);
      else this.spawnEnemy(this.rng() < 0.5 ? "wisp" : "dart", false);
    }
  },


  /** Взрыв: пролёт моста рушится в воду вместе с зомби на нём. Дальше машина едет к бункеру. */
  collapseBridge(this: Sim, events: SimEvent[]): void {
    this.bridgePhase = 0;
    this.bridgeDown = true;
    this.bridgeT = 0;
    this.task = null;
    this.storyEvent("bridge");
    const cy = (BRIDGE_GAP0 + BRIDGE_GAP1) / 2;
    for (let i = 0; i < 3; i++) {
      const y = BRIDGE_GAP0 + ((i + 0.5) / 3) * (BRIDGE_GAP1 - BRIDGE_GAP0);
      this.burst(BRIDGE_X, y, 22, 255, 150, 60, 0.8, 240);
      this.burst(BRIDGE_X, y, 12, 70, 64, 58, 1, 150);
      this.missileBooms.push({ x: BRIDGE_X + (i - 1) * 30, y, t: -i * 0.12 });
    }
    // Это же салют: разноцветные искры над взрывом и большая надпись.
    const salute = [[255, 80, 90], [90, 200, 255], [255, 220, 60], [140, 255, 120], [230, 120, 255]];
    for (let i = 0; i < 10; i++) {
      const [r, g, b] = salute[i % salute.length]!;
      this.burst(BRIDGE_X + (this.rng() - 0.5) * 200, BRIDGE_Y0 + 40 - this.rng() * 260, 14, r, g, b, 1.1, 220);
    }
    this.pop(BRIDGE_X, BRIDGE_Y0 - 60, ["БА-БАХ!!!", "С ПРАЗДНИКОМ!!!"], ["KA-BOOM!!!", "HAPPY HOLIDAYS!!!"], true);
    this.addGlow(BRIDGE_X, cy, 260, 1);
    this.kick(5, 6);
    this.flash = Math.min(0.5, this.flash + 0.3);
    // Все, кто был на мосту, падают в воду; у самого берега — отбрасывает.
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.bridge || e.y > BRIDGE_Y0 + 20) {
        e.alive = false;
        continue;
      }
      if (Math.hypot(e.x - BRIDGE_X, e.y - BRIDGE_Y0) < 180) this.hurtEnemy(e, 999, BRIDGE_X, BRIDGE_Y0 + 60, events, false);
    }
    this.banner = "МОСТ ОБРУШЕН!";
    this.bannerT = 2.2;
    events.push({ type: "sfx", name: "explode" });
    events.push({ type: "sfx", name: "explode", vol: 0.8, big: true });
    this.startConvoy();
  },


  /** Город зачищен, но у машины на парковке пробито колесо: надо дойти и поменять, отбиваясь. */
  startParkFix(this: Sim, events: SimEvent[]): void {
    this.parkFix = 0;
    this.spawnAcc = 0;
    this.banner = "МАШИНА НА ПАРКОВКЕ — ПОМЕНЯЙ КОЛЕСО";
    this.bannerT = 2.6;
    this.storyEvent("park");
    events.push({ type: "sfx", name: "stagger" });
  },


  stepParkFix(this: Sim, dt: number, events: SimEvent[]): void {
    const city = this.city;
    const car = city && city.getaway >= 0 ? city.props[city.getaway] : null;
    const p = this.player;
    if (!car) {
      this.parkFix = 1;
      return;
    }
    const near = p.alive && !p.dying && Math.hypot(p.x - car.x, p.y - car.y) < 100;
    if (near) {
      this.parkFix = Math.min(1, this.parkFix + dt / PARK_FIX_TIME);
      if (this.rng() < dt * 8) this.burst(p.x + Math.cos(p.facing) * 16, p.y + Math.sin(p.facing) * 16, 2, 200, 180, 140, 0.22, 60);
    } else this.parkFix = Math.max(0, this.parkFix - dt * 0.05);
    this.task = { x: car.x, y: car.y, prog: this.parkFix, carry: false };
    if (this.parkFix >= 1) {
      this.task = null;
      this.banner = "КОЛЕСО НА МЕСТЕ — ПОЕХАЛИ!";
      this.bannerT = 1.8;
      events.push({ type: "sfx", name: "levelup" });
      this.startGetaway();
      return;
    }
    // Зомби тянутся к машине, пока герой возится с колесом.
    this.spawnAcc += dt;
    while (this.spawnAcc >= 1.15) {
      this.spawnAcc -= 1.15;
      if (this.aliveEnemies() >= 14) break;
      this.spawnEnemy(this.rng() < 0.6 ? "dart" : "wisp", false);
    }
  },


  /** Туннель зачищен, но бензин на нуле: слить у брошенной машины внизу и залить в свою. Зомби лезут снизу. */
  startTunnelHold(this: Sim, events: SimEvent[]): void {
    this.storyEvent("siphon");
    // Пока герой возится с бензином и бульдозером — из темноты выходит Тень и мешает.
    this.spawnSideBoss("howler", "Тень", 0.42);
    const car = this.tunnelCar;
    const cy = car ? car.y : 0;
    // Брошенная машина ниже нашей, не у самого въезда.
    let best = -1;
    let bd = 1e9;
    for (const [i, c] of TUNNEL_PARKED.entries()) {
      if (c.y < cy + 260) continue;
      const d = Math.abs(c.y - (cy + 460));
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    this.tunnelDonor = best;
    this.tunnelFuel = best >= 0 ? 1 : 2;
    this.tunnelFix = 0;
    this.tunnelHold = 1;
    this.tunnelHoldMax = 1;
    this.tunnelRushT = 9;
    this.banner = best >= 0 ? "БЕНЗИН НА НУЛЕ! СЛЕЙ У МАШИНЫ ВНИЗУ" : "БЕНЗИН НА НУЛЕ!";
    this.bannerT = 2.6;
    this.kick(2, 3);
    this.spawnAcc = 0;
    events.push({ type: "sfx", name: "stagger" });
  },


  stepTunnelHold(this: Sim, dt: number, events: SimEvent[]): void {
    const car = this.tunnelCar;
    const p = this.player;
    const donor = this.tunnelDonor >= 0 ? TUNNEL_PARKED[this.tunnelDonor] : null;
    // Бульдозер едет на завал: зомби уже не лезут, ждём, пока он сдвинет обломки, и едем вперёд.
    if (this.tunnelFuel === 4) {
      this.task = null;
      const d = this.dozer;
      // Камера едет за бульдозером и смотрит на пробку: всё действие — в кадре.
      this.camHold = { x: 0, y: Math.max(-370, d.y - 120) };
      this.stepJam(dt, events);
      if (d.moving) {
        // Пока отвал давит машину — ползёт медленно и трясётся; в паузах — едет бодрее.
        d.strain = Math.max(0, d.strain - dt);
        const v = d.strain > 0 ? 26 : 88;
        d.y = Math.max(DOZER_STOP_Y, d.y - v * dt);
        d.shake = Math.sin(this.player.time * (d.strain > 0 ? 55 : 32)) * (d.strain > 0 ? 2.4 : 1);
        if (this.rng() < dt * (d.strain > 0 ? 18 : 6)) this.burst(DOZER_X + (this.rng() - 0.5) * 80, d.y - 46, 2, 150, 140, 120, 0.5, 70);
        if (d.y <= DOZER_STOP_Y + 0.5) d.moving = false;
        if (Math.abs(d.y - d.coverY) > 6 || !d.moving) this.placeDozerCovers();
      } else d.shake *= 0.85;
      // Готово, когда все машины улеглись и бульдозер встал.
      if (!d.moving && this.jam.every((c, i) => c.t >= TUNNEL_JAM[i]!.dur)) {
        d.done += dt;
        if (d.done > 0.5) d.open = 1;
      } else d.open = Math.min(0.99, this.jam.filter((c) => c.t >= 0).length / Math.max(1, this.jam.length));
      if (d.open >= 1 && !d.moving) {
        // Проезд свободен: обломки ушли к стенам.
        for (const c of this.covers) if (c.prop === -2) c.alive = false;
        this.tunnelFuel = 0;
        this.tunnelHold = 0;
        this.banner = "ПРОЕЗД СВОБОДЕН — ПОЕХАЛИ!";
        this.bannerT = 1.8;
        events.push({ type: "sfx", name: "levelup" });
        this.beginTunnelLeave();
      }
      return;
    }
    const at =
      this.tunnelFuel === 3
        ? { x: DOZER_X, y: DOZER_Y }
        : this.tunnelFuel === 1 && donor
          ? { x: donor.x, y: donor.y }
          : car
            ? { x: car.x, y: car.y }
            : { x: p.x, y: p.y };
    const near = p.alive && !p.dying && Math.hypot(p.x - at.x, p.y - at.y) < 105;
    this.tunnelGuard = near;
    if (near) {
      this.tunnelFix = Math.min(1, this.tunnelFix + dt / (this.tunnelFuel === 1 ? SIPHON_TIME : this.tunnelFuel === 3 ? DOZER_START_TIME : POUR_TIME));
      if (this.rng() < dt * 8) this.burst(p.x + Math.cos(p.facing) * 16, p.y + Math.sin(p.facing) * 16, 2, 120, 110, 90, 0.22, 60);
    }
    this.task = { x: at.x, y: at.y, prog: this.tunnelFix, carry: this.tunnelFuel === 2 };
    if (this.tunnelFix >= 1) {
      if (this.tunnelFuel === 1) {
        this.tunnelFuel = 2;
        this.tunnelFix = 0;
        this.banner = "НЕСИ БЕНЗИН К СВОЕЙ МАШИНЕ";
        this.bannerT = 2;
        events.push({ type: "sfx", name: "pickup" });
      } else if (this.tunnelFuel === 2) {
        // Заправили. Но впереди завал — заводим бульдозер, он его сдвинет.
        this.tunnelFuel = 3;
        this.tunnelFix = 0;
        this.banner = "ЗАПРАВИЛИ! ТЕПЕРЬ ЗАВЕДИ БУЛЬДОЗЕР";
        this.bannerT = 2.4;
        events.push({ type: "sfx", name: "pickup" });
        this.storyEvent("dozer");
      } else if (this.tunnelFuel === 3) {
        // Бульдозер завёлся и сам едет на завал.
        this.tunnelFuel = 4;
        this.tunnelFix = 0;
        this.task = null;
        this.dozer.moving = true;
        events.push({ type: "sfx", name: "engine" });
        this.banner = "БУЛЬДОЗЕР РАСЧИЩАЕТ ЗАВАЛ!";
        this.bannerT = 2.4;
        events.push({ type: "sfx", name: "levelup" });
      }
    }
    // Ровный поток снизу, к концу — гуще.
    const k = Math.min(1, (this.tunnelFuel - 1 + this.tunnelFix) / 3);
    const rate = 0.85 - k * 0.35;
    this.spawnAcc += dt;
    while (this.spawnAcc >= rate) {
      this.spawnAcc -= rate;
      if (this.aliveEnemies() >= Math.min(this.enemyCap, 26)) break;
      this.tunnelSpawn(this.pickKind(this.stageT));
    }
    // Прорыв: пачка бегунов с въезда.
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
