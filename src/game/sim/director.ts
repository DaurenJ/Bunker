import { stageDef, STAGE_COUNT } from "../stages";
import { waveBudget } from "../upgrades";
import { type SimEvent } from "./shared";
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

    this.nextHeart -= dt;
    if (this.nextHeart <= 0 && this.phase === "wave") {
      this.spawnHeart();
      this.nextHeart = (52 + this.rng() * 36) * this.runMul().heart;
    }
    this.nextMg -= dt;
    if (this.nextMg <= 0 && this.phase === "wave") {
      this.spawnMg(this.player.x, this.player.y);
      this.nextMg = 110 + this.rng() * 50;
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
    if (!this.indoors && this.player.time >= this.nextApe) {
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
    if (this.waveSpawned >= this.waveBudget && this.fieldClear()) {
      for (const e of this.enemies) if (e.alive && e.bits === 1) e.alive = false;
      if (this.street) {
        if (this.stageN < 2) {
          this.startWave(2);
          return;
        }
        if (!this.ending) this.startGetaway();
        if (this.ending) this.stepGetaway(dt, events);
        else this.startWave(3);
        return;
      }
      if (this.tunnel) {
        this.beginTunnelLeave();
        return;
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
    const rate = this.tunnel ? 0.42 : bunker ? (this.stageN >= 6 ? 0.32 : 0.4) : this.indoors ? (packed ? 0.7 : 0.95) : early ? 0.32 : band === 1 ? 0.46 : band === 2 ? 0.5 : band === 3 ? 0.42 : band === 4 ? 0.36 : 0.32;
    const burst = this.tunnel ? 2 : bunker ? 3 : this.indoors ? (packed ? 2 : 1) : (early ? 1 : band === 1 ? 2 : band >= 4 ? 3 : 2) * 2;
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


  fightN(this: Sim): number {
    if (this.street || this.tunnel) return Math.max(1, this.street ? this.stageN : 1);
    if (this.indoors) return Math.max(1, this.stageN - 4);
    return Math.max(1, this.stageN - 6);
  },


  waveTitle(n: number): string {
    return stageDef(n).name.ru;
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
