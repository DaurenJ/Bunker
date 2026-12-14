import type { DraftCard, WeaponId } from "../types";
import { NOVA_STOCK, STEP_XP, magFor, isGun, type Enemy, type Ally, type SimEvent } from "./shared";
import type { Sim } from "./core";
import { CARD_CAP } from "../upgrades";
import { perkMul } from "../perks";

// Опыт, карты прокачки, оружие и пассивки
export const progressMethods = {

  addXp(this: Sim, val: number, events: SimEvent[], slot = 0): void {
    if (this.attract) return;
    const body = this.coop && slot > 0 ? this.allies.find((a) => a.slot === slot) : this.player;
    if (!body) return;
    body.xp += val * perkMul(this.perks).xp * this.runMul().xp;
    this.pumpOffers(events);
  },


  gainXp(this: Sim, slot: number, val: number, events: SimEvent[]): void {
    const body = slot === 0 ? this.player : this.allies.find((a) => a.slot === slot);
    if (!body) return;
    body.xp += val * perkMul(this.perks).xp * this.runMul().xp;
    this.pumpOffers(events);
  },


  pumpOffers(this: Sim, events: SimEvent[]): void {
    if (this.attract) return;
    const slots: number[] = [];
    if (!this.coop || (this.slot0in && this.player.alive && !this.player.away && !this.player.dying)) slots.push(0);
    if (this.coop) {
      for (const a of this.allies) if (a.connected && a.alive && !a.away && !a.dying) slots.push(a.slot);
    }
    for (const slot of slots) {
      if (this.offers.has(slot)) continue;
      const body = slot === 0 ? this.player : this.allies.find((a) => a.slot === slot);
      if (!body || !body.alive || body.dying) continue;
      if (body.xp < STEP_XP(body.level)) continue;
      body.xp -= STEP_XP(body.level);
      body.level += 1;
      body.cooldownMul = Math.max(0.62, body.cooldownMul * 0.975);
      body.speedMul *= 1.018;
      body.hp = Math.min(body.maxHp, body.hp + 8);
      body.popT = 0.46;
      if (slot === 0) {
        this.kick(1.8, 3);
        this.flash = Math.min(0.28, this.flash + 0.12);
        this.punch = Math.max(this.punch, 0.5);
        // Ударная волна нового уровня: отбрасывает ближних зомби, чтобы выбор карты не стоил здоровья.
        for (const e of this.enemies) {
          if (!e.alive || e.boss) continue;
          const dx = e.x - body.x;
          const dy = e.y - body.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d > 220) continue;
          const k = 1 - d / 220;
          e.kx += (dx / d) * 720 * k;
          e.ky += (dy / d) * 720 * k;
        }
        this.ringBurst(body.x, body.y, 120);
        this.burst(body.x, body.y, 18, 120, 200, 255, 0.5, 260);
      }
      this.openSlotOffer(slot, events);
    }
  },


  openSlotOffer(this: Sim, slot: number, events: SimEvent[]): void {
    const cards = slot === 0 ? this.draft() : this.draftFor(this.allies.find((a) => a.slot === slot));
    if (!cards.length) return;
    // Выбора больше нет: улучшение берётся само, игра не встаёт на паузу.
    // Над героем всплывает, что прокачалось, — видно и без лишних нажатий.
    const card = cards[Math.floor(this.rng() * cards.length)]!;
    this.applyCard(card, slot);
    const body = slot === 0 ? this.player : (this.allies.find((a) => a.slot === slot) ?? this.player);
    const own = slot === 0 ? this.weapons : (this.allies.find((a) => a.slot === slot)?.weapons ?? this.weapons);
    const lv = own.find((w) => w.id === card.weaponId)?.level ?? card.level;
    const en = this.lang === "en";
    const text =
      card.weaponId === "nova"
        ? en ? `GRENADES ×2 · LV ${lv}` : `ГРАНАТЫ ×2 · УР. ${lv}`
        : card.weaponId === "turret"
          ? en ? `TURRET LV ${lv}` : `ТУРЕЛЬ УР. ${lv}`
          : en ? "LEVEL UP!" : "ПРОКАЧКА!";
    this.floatBig(text, body.x, body.y - 64, 255, 206, 70);
    events.push({ type: "sfx", name: "levelup" });
  },


  pumpLevel(this: Sim, slot: number): DraftCard[] | null {
    const leftover: SimEvent[] = [];
    this.gainXp(slot, 0, leftover);
    const hit = leftover.find((ev) => ev.type === "levelup");
    return hit && hit.type === "levelup" ? hit.cards : null;
  },


  draftFor(this: Sim, ally: Ally | undefined): DraftCard[] {
    if (!ally) return this.draft();
    let cards: DraftCard[] = [];
    this.withAlly(ally, () => {
      cards = this.draft();
    });
    return cards;
  },


  withAlly(this: Sim, ally: Ally, fn: () => void): void {
    const p = this.player;
    const saved = {
      weapons: this.weapons,
      passives: this.passives,
      damageMul: p.damageMul,
      cooldownMul: p.cooldownMul,
      speedMul: p.speedMul,
      magnet: p.magnet,
      extra: p.extra,
      regen: p.regen,
      thorns: p.thorns,
      maxHp: p.maxHp,
      hp: p.hp,
      level: p.level,
    };
    this.weapons = ally.weapons;
    this.passives = ally.passives;
    p.damageMul = ally.damageMul;
    p.cooldownMul = ally.cooldownMul;
    p.speedMul = ally.speedMul;
    p.magnet = ally.magnet;
    p.extra = ally.extra;
    p.regen = ally.regen;
    p.thorns = ally.thorns;
    p.maxHp = ally.maxHp;
    p.hp = ally.hp;
    p.level = ally.level;
    fn();
    ally.weapons = this.weapons;
    ally.passives = this.passives;
    ally.damageMul = p.damageMul;
    ally.cooldownMul = p.cooldownMul;
    ally.speedMul = p.speedMul;
    ally.magnet = p.magnet;
    ally.extra = p.extra;
    ally.regen = p.regen;
    ally.thorns = p.thorns;
    ally.maxHp = p.maxHp;
    ally.hp = Math.min(p.hp, p.maxHp);
    ally.level = p.level;
    this.weapons = saved.weapons;
    this.passives = saved.passives;
    p.damageMul = saved.damageMul;
    p.cooldownMul = saved.cooldownMul;
    p.speedMul = saved.speedMul;
    p.magnet = saved.magnet;
    p.extra = saved.extra;
    p.regen = saved.regen;
    p.thorns = saved.thorns;
    p.maxHp = saved.maxHp;
    p.hp = saved.hp;
    p.level = saved.level;
  },


  xpNext(this: Sim, level?: number): number {
    return STEP_XP(level ?? this.player.level);
  },


  barrelReady(this: Sim, angle: number): boolean {
    const d = Math.atan2(Math.sin(angle - this.player.facing), Math.cos(angle - this.player.facing));
    return Math.abs(d) < 0.2;
  },


  targetWithin(this: Sim, dist: number): Enemy | null {
    const t = this.nearest();
    if (!t) return null;
    const dx = t.x - this.player.x;
    const dy = t.y - this.player.y;
    if (dx * dx + dy * dy > dist * dist) return null;
    return t;
  },


  /** Ближайший зомби, по которому можно стрелять: пули не летят сквозь машины и деревья. */
  nearest(this: Sim): Enemy | null {
    const p = this.player;
    const best = this.closest(p.x, p.y, 520, false);
    if (!best || this.shotClear(p.x, p.y, best)) return best;
    const list: { e: Enemy; d: number }[] = [];
    const take = (e: Enemy) => {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = dx * dx + dy * dy;
      if (d < 520 * 520) list.push({ e, d });
    };
    if (this.gridReady) this.forNear(p.x, p.y, 520, take);
    else for (const e of this.enemies) if (e.alive) take(e);
    list.sort((a, b) => a.d - b.d);
    const n = Math.min(list.length, 10);
    for (let i = 0; i < n; i++) {
      const hit = list[i]!;
      if (hit.e !== best && this.shotClear(p.x, p.y, hit.e)) return hit.e;
    }
    return null;
  },


  /** Свободна ли линия выстрела до зомби (те же препятствия, что останавливают пули). */
  /** wallsOnly — проверяем только сплошные стены (для взрывов: укрытия ударную волну не держат). */
  shotClear(this: Sim, x: number, y: number, e: Enemy, wallsOnly = false): boolean {
    const dx = e.x - x;
    const dy = e.y - y;
    const len = Math.hypot(dx, dy);
    if (len < (wallsOnly ? 14 : 40)) return true;
    // конец отрезка чуть короче: зомби вплотную к препятствию остаётся досягаемым
    const reach = Math.max(0, len - e.r * 0.7);
    const ux = dx / len;
    const uy = dy / len;
    for (const c of this.covers) {
      if (!c.alive) continue;
      // Стены бункера сплошные (кроме решёток); прочие стены — только для ходьбы.
      const block = c.wall ? c.solid && !c.grate : !wallsOnly;
      if (!block) continue;
      const cx = c.x - x;
      const cy = c.y - y;
      const t = cx * ux + cy * uy;
      if (t < 0 || t > reach + c.r) continue;
      const tc = Math.min(t, reach);
      const px = cx - ux * tc;
      const py = cy - uy * tc;
      if (px * px + py * py < c.r * c.r * (c.wall ? 1 : 0.7)) {
        // сам стрелок или зомби внутри препятствия — это не преграда
        if (cx * cx + cy * cy < c.r * c.r) continue;
        const ex = c.x - e.x;
        const ey = c.y - e.y;
        if (ex * ex + ey * ey < c.r * c.r * 0.5) continue;
        return false;
      }
    }
    return true;
  },


  addWeapon(this: Sim, id: WeaponId): void {
    if (isGun(id)) {
      this.grantGun(id);
      return;
    }
    const existing = this.weapons.find((w) => w.id === id);
    if (existing) {
      existing.level = Math.min(5, existing.level + 1);
      if (id === "orbit") this.syncOrbit(existing.level);
      if (id === "turret") this.placeTurret(existing.level);
      // Граната: снова две в запасе.
      if (id === "nova") existing.ammo = existing.mag = NOVA_STOCK;
      return;
    }
    if (this.weapons.length >= 6) return;
    this.weapons.push({ id, level: 1, cd: 0.2, ammo: magFor(id), mag: magFor(id) });
    if (id === "orbit") this.syncOrbit(1);
    if (id === "turret") this.placeTurret(1);
  },


  syncOrbit(this: Sim, level: number): void {
    this.orbit.level = level;
    this.orbit.count = level;
    this.orbit.radius = 36 + level * 2;
    this.orbit.dmg = 14 + level * 4;
    this.orbit.size = 12 + level;
  },


  /** Стоя лечит до полного. В лазарете — быстрее. */
  standingKit(this: Sim, body: { hp: number; maxHp?: number; x?: number; y?: number }, dt: number): void {
    if (this.attract || body.hp <= 0) return;
    const max = body.maxHp ?? body.hp;
    if (body.hp >= max) return;
    const med = this.indoors && !this.street && !this.tunnel && (body.y ?? 99) < -260 && (body.x ?? 0) < 200;
    // Самолечения стоя больше нет — лечит только лазарет в бункере.
    if (!med) return;
    const n = Math.max(1, Math.min(10, this.stageN));
    const rate = (0.45 + (n - 1) * 0.35) * (med ? 5 : 1);
    body.hp = Math.min(max, body.hp + rate * dt);
  },


  addPassive(this: Sim, id: string): void {
    this.passives[id] = (this.passives[id] ?? 0) + 1;
    const p = this.player;
    if (id === "damage") p.damageMul *= 1.18;
    if (id === "haste") p.cooldownMul *= 0.88;
    if (id === "hull") {
      p.maxHp += 25;
      p.hp += 25;
    }
    if (id === "swift") p.speedMul *= 1.12;
    if (id === "magnet") p.magnet += 42;
  },


  draft(this: Sim): DraftCard[] {
    const bag: DraftCard[] = [];
    // Штыков вокруг героя больше нет: вместо них у героя всегда нож в руках.
    // Стволы теперь только подбираются с земли; в картах — гранаты и турель.
    const arms: WeaponId[] = ["nova"];
    if (!this.street && !this.tunnel && !this.indoors) arms.push("turret");
    for (const id of arms) {
      const owned = this.weapons.find((w) => w.id === id);
      const level = owned?.level ?? 0;
      if (level >= 5) continue;
      if (!owned && this.weapons.length >= 6) continue;
      const next = level + 1;
      bag.push({
        key: `${id}-${next}-${Math.floor(this.rng() * 9999)}`,
        kind: "weapon",
        weaponId: id,
        level: next,
        rarity: next >= 4 ? "epic" : next >= 2 ? "rare" : "common",
      });
    }
    const shuffle = (arr: DraftCard[]) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        const swap = arr[i]!;
        arr[i] = arr[j]!;
        arr[j] = swap;
      }
    };
    // Пассивные улучшения (урон, скорострельность, пробивание…) — чтобы уровни давали выбор и после того, как оружие набрано.
    const passiveBag: DraftCard[] = [];
    for (const [id, cap] of Object.entries(CARD_CAP)) {
      const level = this.passives[id] ?? 0;
      if (level >= cap) continue;
      const next = level + 1;
      passiveBag.push({
        key: `${id}-${next}-${Math.floor(this.rng() * 9999)}`,
        kind: "passive",
        passiveId: id,
        level: next,
        rarity: next >= 4 ? "epic" : next >= 2 ? "rare" : "common",
      });
    }
    shuffle(bag);
    shuffle(passiveBag);
    // Обычно 2 оружия + 1 улучшение; иногда 1 + 2. Если оружия мало — добираем улучшениями.
    let wantPassive = Math.min(passiveBag.length, bag.length >= 2 ? 1 : 3 - bag.length);
    if (bag.length >= 2 && passiveBag.length >= 2 && this.rng() < 0.3) wantPassive = 2;
    const out = [...bag.slice(0, 3 - wantPassive), ...passiveBag.slice(0, wantPassive)];
    for (const c of [...bag.slice(3 - wantPassive), ...passiveBag.slice(wantPassive)]) {
      if (out.length >= 3) break;
      out.push(c);
    }
    shuffle(out);
    return out.slice(0, 3);
  },


  applyCard(this: Sim, card: DraftCard, slot = 0): void {
    if (!this.coop) this.frozen = false;
    this.offers.delete(slot);
    const applyNow = () => {
      if (card.kind === "weapon" && card.weaponId) this.addWeapon(card.weaponId);
      if (card.kind === "passive" && card.passiveId) {
        if (card.passiveId.startsWith("c-")) this.bumpUpgrade(card.passiveId);
        else this.addPassive(card.passiveId);
        if (card.passiveId === "back" || card.passiveId === "boots" || card.passiveId === "focus") {
          this.stylePop = 0.65;
          this.stylePopId = card.passiveId;
        }
      }
    };
    if (slot > 0) {
      const ally = this.allies.find((a) => a.slot === slot);
      if (ally) this.withAlly(ally, applyNow);
      return;
    }
    applyNow();
    if (this.fieldCard) this.leaveBunker();
  },
};

export type ProgressApi = typeof progressMethods;
