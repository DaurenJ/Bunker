// Игровой HUD: здоровье и опыт, уровень и враги, счёт и серия, оружие, способности, баннеры.
import { memo, useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { CarFront, Flag, Pause, Skull } from "lucide-react";
import { useGameStore } from "@/game/store";
import { asset } from "@/game/asset";
import { t, WEAPON_COPY, type Lang } from "@/game/copy";
import { cn } from "@/lib/utils";
import { TokenIcon, UpgradeGlyph } from "./icons";
import { ModChip, ModReveal } from "./meta";
import type { WeaponId, WeaponLoadout } from "@/game/types";

const COMBO_TIERS: { at: number; ru: string; en: string; color: string }[] = [
  { at: 5, ru: "Неплохо", en: "Nice", color: "#ffe3a3" },
  { at: 10, ru: "Отлично", en: "Great", color: "#ffc247" },
  { at: 20, ru: "Бойня", en: "Carnage", color: "#ff9a3c" },
  { at: 35, ru: "Резня", en: "Massacre", color: "#ff6a2a" },
  { at: 50, ru: "Неудержим", en: "Unstoppable", color: "#ff4b4b" },
  { at: 80, ru: "Легенда", en: "Legendary", color: "#e879f9" },
];

function comboTier(n: number) {
  let tier = -1;
  for (let i = 0; i < COMBO_TIERS.length; i++) if (n >= COMBO_TIERS[i]!.at) tier = i;
  return tier;
}

export function Hud({ onPause, onAbility, onGun, coarse }: { onPause: () => void; onSkill?: () => void; onAbility?: (i: number) => void; onGun?: (id: WeaponId) => void; coarse?: boolean }) {
  // Только то, что рисует сам Hud: остальные части подписаны на свои поля и перерисовываются отдельно.
  const hud = useGameStore(
    useShallow((s) => ({
      hp: s.hud.hp,
      maxHp: s.hud.maxHp,
      xp: s.hud.xp,
      xpNext: s.hud.xpNext,
      level: s.hud.level,
      score: s.hud.score,
      kills: s.hud.kills,
      weapons: s.hud.weapons,
      abil: s.hud.abil,
      ghost: s.hud.ghost,
      nudge: s.hud.nudge,
    })),
  );
  const screen = useGameStore((s) => s.screen);
  const lang = useGameStore((s) => s.meta.settings.lang);
  const ru = lang === "ru";
  const hp = Math.max(0, Math.min(1, hud.hp / Math.max(1, hud.maxHp)));
  const xp = hud.xpNext > 0 ? Math.max(0, Math.min(1, hud.xp / hud.xpNext)) : 0;
  const low = hp < 0.34;

  return (
    // translate="no": цифры HUD меняются каждый кадр, переводчик браузера их бы «заморозил».
    // Тексты (задание, реплики, баннеры) помечены translate="yes" и пересоздаются при смене.
    <div translate="no" className="pointer-events-none absolute inset-0 z-10 select-none pt-[max(10px,env(safe-area-inset-top))] pr-[max(10px,env(safe-area-inset-right))] pb-[max(10px,env(safe-area-inset-bottom))] pl-[max(10px,env(safe-area-inset-left))] sm:p-4">
      {/* Верхняя полоса: слева пауза и счёт, справа здоровье и оружие (flex-row-reverse) */}
      <div className="flex flex-row-reverse items-start justify-between gap-2">
        {/* Уровень (опыт — кольцом вокруг цифры) и здоровье тремя сердечками — справа */}
        <div className="flex min-w-0 flex-col items-end gap-1.5">
          <div className="hud-chip flex min-w-0 flex-row-reverse items-center gap-2.5 rounded-2xl p-2 pl-3 sm:gap-3 sm:p-2.5">
            <LevelBadge level={hud.level} xp={Math.round(xp * 100) / 100} />
            <Hearts hp={Math.round(hp * 300) / 300} low={low} label={`${t("hp", lang)} ${Math.ceil(hud.hp)}/${hud.maxHp}`} />
            <SlamCharge cd={hud.abil[2]?.cd ?? 0} max={hud.abil[2]?.max ?? 1} lang={lang} />
          </div>
          {/* Оружие в руках — под жизнями */}
          {!hud.ghost ? <ArmsChips weapons={hud.weapons} lang={lang} onGun={onGun} /> : null}
        </div>

        {/* Уровень: на узком экране — второй строкой по центру */}
        <div className="absolute left-1/2 top-[calc(max(10px,env(safe-area-inset-top))+112px)] -translate-x-1/2 sm:static sm:flex sm:min-w-0 sm:flex-1 sm:translate-x-0 sm:justify-center">
          <StageBlock lang={lang} />
        </div>

        {/* Пауза и счёт — слева (пауза у самого края); на поле под ними — машина */}
        <div className="flex flex-col items-start gap-1.5">
        <div className="flex flex-row-reverse items-start gap-1.5 sm:gap-2">
          <div className="hud-chip rounded-2xl px-2.5 py-1.5 text-left sm:px-3">
            <div className="font-mono text-[17px] font-bold leading-none tabular-nums text-fg sm:text-xl">{hud.score.toLocaleString(ru ? "ru-RU" : "en-US")}</div>
            <div className="mt-1 flex items-center justify-start gap-1 font-mono text-[11px] leading-none tabular-nums text-muted">
              <Skull className="size-3" strokeWidth={2} />
              {hud.kills}
            </div>
          </div>
          <button type="button" onClick={onPause} className="hud-chip icon-btn pointer-events-auto" aria-label={t("pause", lang)}>
            <Pause className="size-5" strokeWidth={2.2} />
          </button>
        </div>
        <CarDock lang={lang} />
        </div>
      </div>

      <BossBar lang={lang} />
      {screen !== "levelup" ? (
        <>
          <Banner />
          <Caption />
          <Finale />
          <ModReveal />
        </>
      ) : null}
      <ComboMeter lang={lang} />
      <RewardPop lang={lang} />

      {hud.nudge && screen === "playing" ? <MoveHint lang={lang} coarse={!!coarse} /> : null}

      {hud.ghost ? (
        <p className="absolute inset-x-0 top-[38%] text-center font-display text-lg text-muted text-stroke">
          {ru ? "Вы погибли — наблюдаете за командой" : "You fell — spectating"}
        </p>
      ) : null}

      {/* Справа внизу: две способности; левый нижний угол свободен для пальца. */}
      {!hud.ghost ? (
        <div className="absolute bottom-[max(12px,env(safe-area-inset-bottom))] right-[max(10px,env(safe-area-inset-right))] flex flex-col items-end gap-2 sm:right-4">
          <AbilityPad abil={hud.abil} coarse={!!coarse} lang={lang} onAbility={onAbility} />
        </div>
      ) : null}
    </div>
  );
}

/** Здоровье: три сердечка, каждое — треть запаса; неполное сердце заполнено частично. */
// Супер-удар (землетрясение) срабатывает сам, когда обступили: кружок показывает заряд, готов — светится.
const SlamCharge = memo(function SlamCharge({ cd, max, lang }: { cd: number; max: number; lang: Lang }) {
  const k = max > 0 ? Math.max(0, Math.min(1, 1 - cd / max)) : 1;
  const ready = cd <= 0;
  const r = 13;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-8 place-items-center" title={lang === "ru" ? "Супер-удар: сработает сам, когда окружат" : "Super slam: fires by itself when you're surrounded"}>
      <svg viewBox="0 0 32 32" className="absolute inset-0 size-8 -rotate-90">
        <circle cx="16" cy="16" r={r} fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
        <circle cx="16" cy="16" r={r} fill="none" stroke={ready ? "#ffc247" : "#8fb3ff"} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${c * k} ${c}`} />
      </svg>
      <span className={cn("relative text-sm leading-none", ready ? "pulse-soft drop-shadow-[0_0_6px_#ffc247]" : "opacity-60")}>💥</span>
    </div>
  );
});

const Hearts = memo(function Hearts({ hp, low, label }: { hp: number; low: boolean; label: string }) {
  const path = "M12 21s-7.5-4.6-9.6-9.4C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.7 3.7 4.2 7.1C19.5 16.4 12 21 12 21z";
  return (
    <div role="img" aria-label={label} data-fly="heart" className={cn("flex items-center gap-1", low && "pulse-soft")}>
      {[0, 1, 2].map((i) => {
        const fill = Math.max(0, Math.min(1, hp * 3 - i));
        const id = `heart-clip-${i}`;
        return (
          <svg key={i} viewBox="0 0 24 24" className="size-7 sm:size-8">
            <defs>
              <clipPath id={id}>
                <rect x="0" y="0" width={24 * fill} height="24" style={{ transition: "width .2s" }} />
              </clipPath>
            </defs>
            <path d={path} fill="rgba(20,22,30,0.85)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <path d={path} fill={low ? "#ff3b46" : "#ff4f5e"} clipPath={`url(#${id})`} />
            <path d="M7 8.2c.8-1.2 2.2-1.3 2.9-.6" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" clipPath={`url(#${id})`} />
          </svg>
        );
      })}
    </div>
  );
});

const LevelBadge = memo(function LevelBadge({ level, xp }: { level: number; xp: number }) {
  const prev = useRef(level);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (level > prev.current) setBump((b) => b + 1);
    prev.current = level;
  }, [level]);
  const R = 19;
  const C = 2 * Math.PI * R;
  return (
    <div key={bump} data-fly="xp" className={cn("relative grid size-11 shrink-0 place-items-center sm:size-12", bump ? "pop-in" : "")}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90">
        <circle cx="22" cy="22" r={R} fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.1)" strokeWidth="3.5" />
        <circle cx="22" cy="22" r={R} fill="none" stroke="url(#xpg)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${C * xp} ${C}`} opacity={xp > 0.01 ? 1 : 0} style={{ transition: "stroke-dasharray .2s" }} />
        <defs>
          <linearGradient id="xpg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6fd3ff" />
            <stop offset="1" stopColor="#2b8fff" />
          </linearGradient>
        </defs>
      </svg>
      <span className="relative font-display text-[17px] leading-none text-fg text-stroke">{level}</span>
    </div>
  );
});

const StageBlock = memo(function StageBlock({ lang }: { lang: Lang }) {
  const hud = useGameStore(useShallow((s) => ({ phase: s.hud.phase, left: s.hud.left, stage: s.hud.stage, stageName: s.hud.stageName, threat: s.hud.threat, goal: s.hud.goal, car: s.hud.car })));
  const ru = lang === "ru";
  // Полосы прогресса уровня нет — остаются задание и событие уровня.
  // Машина на поле — в левом углу под счётом (CarDock), центр экрана свободен.
  if (hud.car) return null;
  return (
    <div className="flex min-w-0 flex-col items-center">
      {hud.phase === "warn" ? (
        <div className="mt-1.5 font-cond text-xs font-bold uppercase tracking-[0.2em] text-danger pulse-soft text-stroke">{ru ? "Босс близко" : "Boss incoming"}</div>
      ) : null}
      {hud.goal ? (
        <div key={hud.goal} translate="yes" className="hud-chip mt-1.5 max-w-[60vw] truncate rounded-full px-3 py-1 text-[11px] font-medium text-accent-2">{hud.goal}</div>
      ) : null}
      <ModChip lang={lang} />
    </div>
  );
});

/** Конвой: прочность машины, путь до бункера и что делать — компактно, в левом верхнем углу. */
const CarDock = memo(function CarDock({ lang }: { lang: Lang }) {
  const hud = useGameStore(useShallow((s) => ({ car: s.hud.car, goal: s.hud.goal })));
  const car = hud.car;
  if (!car) return null;
  const ru = lang === "ru";
  const k = Math.max(0, Math.min(1, car.hp / Math.max(1, car.max)));
  const low = k < 0.3;
  const color = k > 0.6 ? "linear-gradient(90deg,#3fa34d,#8fdc5a)" : k > 0.3 ? "linear-gradient(90deg,#d08a1c,#ffc247)" : "linear-gradient(90deg,#9a1420,#ff5a4a)";
  return (
    <div className={cn("hud-chip flex w-36 flex-col gap-1 rounded-xl px-2 py-1.5 opacity-90 sm:w-48", low ? "border-danger/60" : "")}>
      <div className="flex items-center gap-1.5">
        <CarFront className={cn("size-3.5 shrink-0", low ? "text-danger pulse-soft" : "text-accent-2")} strokeWidth={2.2} />
        <div className="bar-track h-2 flex-1 rounded-full">
          <div className="bar-fill rounded-full" style={{ width: `${k * 100}%`, background: color }} />
        </div>
      </div>
      <div className="flex items-center gap-1.5" aria-label={ru ? "Путь" : "Route"}>
        <div className="relative h-1 flex-1 rounded-full bg-white/10">
          <div className="absolute inset-y-0 left-0 rounded-full bg-[#fff1d0]/80" style={{ width: `${car.prog * 100}%` }} />
          <span className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1b1410] bg-[#ffc247]" style={{ left: `${car.prog * 100}%` }} />
        </div>
        <Flag className="size-3 shrink-0 text-accent-2" strokeWidth={2.2} />
      </div>
      {hud.goal ? <div key={hud.goal} translate="yes" className={cn("text-[10px] font-medium leading-tight", car.wait ? "text-danger" : "text-accent-2")}>{hud.goal}</div> : null}
    </div>
  );
});

const BossBar = memo(function BossBar({ lang }: { lang: Lang }) {
  const hud = useGameStore(useShallow((s) => ({ bossHp: s.hud.bossHp, bossMax: s.hud.bossMax, bossName: s.hud.bossName })));
  if (!(hud.bossMax > 0 && hud.bossHp > 0)) return null;
  const k = Math.max(0, Math.min(1, hud.bossHp / hud.bossMax));
  return (
    <div className="fade-in absolute inset-x-0 top-[calc(max(10px,env(safe-area-inset-top))+196px)] flex justify-center px-6 sm:top-[118px]">
      <div className="w-full max-w-lg">
        <div className="mb-1 flex items-end justify-between">
          <span className="flex items-center gap-1.5 font-display text-sm uppercase tracking-wider text-danger text-stroke sm:text-base">
            <Skull className="size-4" strokeWidth={2.2} />
            {hud.bossName ?? t("boss", lang)}
          </span>
          <span className="font-mono text-xs font-bold tabular-nums text-fg text-stroke">{Math.ceil(k * 100)}%</span>
        </div>
        <div className="bar-track h-3.5 rounded-md border border-danger/40 sm:h-4">
          <div className="bar-ghost" style={{ width: `${k * 100}%`, background: "#ffe1c4" }} />
          <div className="bar-fill rounded-md" style={{ width: `${k * 100}%`, background: "linear-gradient(90deg,#7a0d18,#e0283a 60%,#ff6a5a)" }} />
          <div className="bar-ticks" style={{ backgroundSize: "25% 100%" }} />
        </div>
      </div>
    </div>
  );
});

// Сюжетная реплика: портрет (Вера, рация) или картинка находки + текст. Внизу экрана, не мешает бою.
const ITEM_CELLS = [[0, 97], [99, 95], [196, 98], [296, 70], [368, 110], [480, 103], [585, 110], [697, 98]] as const;
const PORTRAIT: Record<string, string> = {
  vera: asset("sprites/story/portrait-vera.webp"),
  veraSmile: asset("sprites/story/portrait-vera-smile.webp"),
  radio: asset("sprites/story/portrait-radio.webp"),
};
const ITEMS_SRC = asset("sprites/story/story-items.webp");

const Caption = memo(function Caption() {
  const line = useGameStore((s) => s.hud.line);
  if (!line) return null;
  const term = line.who === "term";
  const hero = line.who === "hero";
  const cell = line.icon !== undefined ? ITEM_CELLS[line.icon] : undefined;
  const k = 44 / 110;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[12%] z-40 flex justify-center px-3">
      <div
        key={line.id}
        translate="yes"
        className={cn(
          "banner-in flex max-w-md items-center gap-2.5 rounded-xl border px-2.5 py-2 shadow-lg backdrop-blur-sm",
          term ? "border-emerald-500/40 bg-black/85" : "border-white/10 bg-black/65",
        )}
      >
        {cell ? (
          <div
            className="h-11 shrink-0"
            style={{ width: cell[1] * k, backgroundImage: `url(${ITEMS_SRC})`, backgroundSize: `${797 * k}px ${110 * k}px`, backgroundPosition: `-${cell[0] * k}px 0` }}
          />
        ) : PORTRAIT[line.who] ? (
          <img src={PORTRAIT[line.who]} alt="" className="h-11 w-auto shrink-0 rounded-md" draggable={false} />
        ) : null}
        <p
          className={cn(
            "text-[13px] leading-snug sm:text-sm",
            term ? "font-mono uppercase tracking-wide text-emerald-300" : hero ? "italic text-white/80" : line.who === "radio" ? "text-amber-100" : "text-white",
          )}
        >
          {line.text}
        </p>
      </div>
    </div>
  );
});

// Финал после взлёта вертолёта: рассвет, затемнение, экран терминала бункера.
const TERM_LINES = {
  ru: ["ЭВАКУАЦИЯ: ЗАВЕРШЕНА", "ОБЪЕКТ № 01 — СТАТУС: НЕ ОБНАРУЖЕН"],
  en: ["EVACUATION: COMPLETE", "OBJECT No. 01 — STATUS: NOT FOUND"],
};
const TERMINAL = asset("sprites/story/terminal.webp");
const Finale = memo(function Finale() {
  const f = useGameStore((s) => s.hud.finale);
  const lang = useGameStore((s) => s.meta.settings.lang);
  if (f === null) return null;
  const dawn = Math.min(0.6, f / 3.5 * 0.6);
  const black = Math.max(0, Math.min(1, (f - 3.6) / 0.9));
  const typed = (txt: string, start: number) => txt.slice(0, Math.max(0, Math.floor((f - start) * 28)));
  const [a, b] = TERM_LINES[lang === "ru" ? "ru" : "en"];
  const cursor = Math.floor(f * 2.2) % 2 === 0;
  return (
    <div className="pointer-events-none absolute inset-0 z-50">
      <div className="absolute inset-0" style={{ opacity: dawn, background: "linear-gradient(to top, rgba(255,150,80,0.9), rgba(255,200,150,0.45) 45%, rgba(170,190,255,0.15))" }} />
      <div className="absolute inset-0 bg-black" style={{ opacity: black }} />
      {f > 4.3 ? (
        // Старый терминал бункера: текст печатается прямо на его экране (экран в картинке — ~35–65% по ширине, 23–60% по высоте).
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden" style={{ opacity: Math.min(1, (f - 4.3) / 0.5) }}>
          <div className="relative shrink-0" style={{ width: "min(300vw, 160vh)", aspectRatio: "1344 / 756" }}>
            <img src={TERMINAL} alt="" className="absolute inset-0 size-full" draggable={false} />
            <div
              className="absolute flex flex-col justify-center gap-[0.6em] font-mono uppercase leading-tight text-emerald-300"
              style={{ left: "37%", top: "26%", width: "26%", height: "32%", fontSize: "min(3.9vw, 2.1vh)", textShadow: "0 0 6px rgba(90,255,150,0.8)" }}
            >
              <p>{"> "}{typed(a!, 4.8)}{f < 6.4 && cursor ? "▌" : ""}</p>
              {f > 6.4 ? <p className="text-emerald-200">{"> "}{typed(b!, 6.6)}{cursor ? "▌" : ""}</p> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
});

const Banner = memo(function Banner() {
  const banner = useGameStore((s) => s.hud.banner);
  // Полоска здоровья босса стоит там же, где надпись: при боссе надпись опускаем ниже, чтобы не налезали.
  const boss = useGameStore((s) => s.hud.bossMax > 0 && s.hud.bossHp > 0);
  const [shown, setShown] = useState<{ text: string; id: number } | null>(null);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (banner && banner !== last.current) setShown({ text: banner, id: Date.now() });
    last.current = banner;
  }, [banner]);
  useEffect(() => {
    if (!shown) return;
    const id = window.setTimeout(() => setShown(null), 2400);
    return () => window.clearTimeout(id);
  }, [shown]);
  if (!shown) return null;
  return (
    // Надпись сверху, под панелью уровня: центр экрана (герой и зомби вокруг) остаётся открытым.
    <div className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 ${boss ? "top-[31%] sm:top-[24%] short:top-[31%]" : "top-[23%] sm:top-[18%] short:top-[24%]"}`}>
      <div key={shown.id} translate="yes" className="banner-in text-center">
        <div className="mx-auto mb-1 h-px w-36 bg-gradient-to-r from-transparent via-accent to-transparent" />
        <p className="title-fire font-display text-lg uppercase leading-tight opacity-90 sm:text-2xl">{shown.text}</p>
        <div className="mx-auto mt-1 h-px w-36 bg-gradient-to-r from-transparent via-accent to-transparent" />
      </div>
    </div>
  );
});

const ComboMeter = memo(function ComboMeter({ lang }: { lang: Lang }) {
  const combo = useGameStore((s) => s.hud.combo);
  const comboT = useGameStore((s) => s.hud.comboT);
  const tier = comboTier(combo);
  if (combo < 3) return null;
  const tierDef = tier >= 0 ? COMBO_TIERS[tier]! : null;
  const color = tierDef?.color ?? "#fff1d0";
  return (
    <div className="absolute right-[max(10px,env(safe-area-inset-right))] top-[34%] flex flex-col items-end sm:right-5">
      <div key={combo} className="combo-bump origin-right font-display leading-none text-stroke" style={{ color }}>
        <span className="text-lg">×</span>
        <span className="text-4xl sm:text-5xl">{combo}</span>
      </div>
      {tierDef ? (
        <div key={tier} className="pop-in mt-0.5 font-cond text-xs font-bold uppercase tracking-[0.2em] text-stroke sm:text-sm" style={{ color }}>
          {lang === "ru" ? tierDef.ru : tierDef.en}
        </div>
      ) : null}
      <div className="bar-track mt-1.5 h-1 w-20 rounded-full sm:w-24">
        <div className="absolute inset-y-0 right-0 rounded-full" style={{ width: `${Math.min(1, comboT / 2.7) * 100}%`, background: color }} />
      </div>
    </div>
  );
});

const RewardPop = memo(function RewardPop({ lang }: { lang: Lang }) {
  const reward = useGameStore((s) => s.reward);
  if (!reward) return null;
  return (
    <div key={reward.at} className="float-up absolute left-1/2 top-[68%] flex items-center gap-2 rounded-full border border-accent-2/40 bg-black/75 px-4 py-1.5">
      <TokenIcon size={20} />
      <span className="font-display text-lg text-accent-2">+{reward.n}</span>
      <span className="font-cond text-xs uppercase tracking-widest text-muted">{lang === "ru" ? "жетонов" : "tokens"}</span>
    </div>
  );
});

/** Оружие сейчас: подобранный ствол с патронами (или пистолет) и гранаты / турель из карт с уровнем. */
const ArmsChips = memo(function ArmsChips({ weapons, lang, onGun }: { weapons: WeaponLoadout[]; lang: Lang; onGun?: (id: WeaponId) => void }) {
  const isGun = (w: WeaponLoadout) => w.mag != null && w.mag > 0 && w.id !== "pulse" && w.id !== "nova";
  const gun = weapons.find((w) => isGun(w) && !w.stow);
  const spare = weapons.filter((w) => isGun(w) && w.stow && (w.ammo ?? 0) > 0);
  const cards = weapons.filter((w) => w.id === "nova" || w.id === "turret" || w.id === "orbit");
  return (
    <div className="flex items-center gap-1.5">
      <div data-fly="gun" className="hud-chip flex h-9 items-center gap-1.5 rounded-xl px-2" title={WEAPON_COPY[gun?.id ?? "pulse"]?.name[lang]}>
        <UpgradeGlyph id={gun?.id ?? "pulse"} size={22} className="text-accent-2" />
        {gun && gun.ammo != null && gun.mag ? (
          <span className="flex flex-col items-end leading-none">
            <span className="font-display text-sm tabular-nums text-fg">{gun.ammo}</span>
            <span className="mt-0.5 h-[3px] w-10 overflow-hidden rounded-full bg-black/60">
              <span className="block h-full rounded-full bg-accent-2" style={{ width: `${Math.max(0, Math.min(1, gun.ammo / gun.mag)) * 100}%` }} />
            </span>
          </span>
        ) : (
          <span className="font-display text-sm text-muted">∞</span>
        )}
      </div>
      {spare.map((w) => (
        <button
          key={w.id}
          type="button"
          className="hud-chip pointer-events-auto relative grid size-9 place-items-center rounded-xl opacity-80 transition hover:opacity-100 active:scale-95"
          title={(lang === "ru" ? "Взять: " : "Switch: ") + (WEAPON_COPY[w.id]?.name[lang] ?? w.id)}
          onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); onGun?.(w.id); }}
          onClick={(e) => { if (e.detail === 0) onGun?.(w.id); }}
        >
          <UpgradeGlyph id={w.id} size={18} className="text-fg" />
          <span className="absolute -bottom-1 -right-1 rounded-full bg-black/85 px-1 font-mono text-[9px] font-bold leading-[14px] text-accent-2">{w.ammo}</span>
        </button>
      ))}
      {cards.map((w) => (
        <div key={w.id} className="hud-chip relative grid size-9 place-items-center rounded-xl" title={WEAPON_COPY[w.id]?.name[lang]}>
          <UpgradeGlyph id={w.id} size={20} className="text-accent-2" />
          <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-accent font-mono text-[9px] font-bold leading-none text-accent-fg">{w.id === "nova" ? (w.ammo ?? 0) : w.level}</span>
        </div>
      ))}
    </div>
  );
});

const ABILITIES = [
  { ru: "Импульс", en: "Pulse", key: "Q" },
  { ru: "Залп", en: "Salvo", key: "E" },
  { ru: "Удар", en: "Slam", key: "R" },
];

/** Одна кнопка — залп ракет в углу. Ульта «Удар» кнопки не имеет: срабатывает сама, когда героя зажали. */
const AbilityPad = memo(function AbilityPad({ abil, coarse, lang, onAbility }: { abil: { cd: number; max: number; n?: number }[]; coarse: boolean; lang: Lang; onAbility?: (i: number) => void }) {
  const big = coarse ? 76 : 66;
  return (
    <div className="relative" style={{ width: big, height: big + 16 }}>
      <AbilityButton i={1} cd={abil[1]?.cd ?? 0} max={abil[1]?.max ?? 1} live={abil[1]?.n} size={big} pos={{ right: 0, bottom: 16 }} coarse={coarse} lang={lang} onAbility={onAbility} />
    </div>
  );
});

const AbilityButton = memo(function AbilityButton({ i, cd, max, live, size, pos, coarse, lang, onAbility }: { i: number; cd: number; max: number; live?: number; size: number; pos: { right: number; bottom: number }; coarse: boolean; lang: Lang; onAbility?: (i: number) => void }) {
  const ready = cd <= 0;
  const pct = ready ? 1 : Math.max(0, Math.min(1, 1 - cd / Math.max(0.1, max)));
  const R = 34;
  const C = 2 * Math.PI * R;
  const info = ABILITIES[i]!;
  const ult = i === 2;
  const face = ult ? "radial-gradient(circle at 40% 30%, #ffd27a, #ff7a1a 60%, #a33a06)" : i === 0 ? "radial-gradient(circle at 40% 30%, #bfe9ff, #3b9ce0 60%, #0f3d6e)" : "radial-gradient(circle at 40% 30%, #f2f0e6, #9aa6b2 58%, #3a4550)";
  return (
    <div className="absolute flex flex-col items-center" style={{ right: pos.right, bottom: pos.bottom - 16, width: size }}>
      <button
        type="button"
        onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); onAbility?.(i); }}
        onClick={(e) => { if (e.detail === 0) onAbility?.(i); }}
        aria-label={`ability-${i}`}
        title={info[lang === "ru" ? "ru" : "en"]}
        className={cn("pointer-events-auto relative grid touch-none select-none place-items-center rounded-full transition-transform active:scale-90", ready && ult ? "glow-ready" : "")}
        style={{ width: size, height: size, background: ready ? face : "radial-gradient(circle at 40% 30%, #2a2630, #121016)", boxShadow: ready ? "0 0 0 2px rgba(255,255,255,0.18) inset" : undefined }}
      >
        <svg viewBox="0 0 76 76" className="absolute inset-0 size-full -rotate-90" aria-hidden>
          <circle cx="38" cy="38" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
          {!ready ? <circle cx="38" cy="38" r={R} fill="none" stroke="#ffb347" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} /> : null}
        </svg>
        {ready ? <AbilityIcon i={i} size={Math.round(size * 0.46)} /> : <span className="relative font-display text-xl text-fg">{Math.ceil(cd)}</span>}
        {live != null ? (
          // Навык идёт: сколько ракет ещё в ранце.
          <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-black/60 bg-[#ffd27a] px-1 font-display text-sm leading-none text-[#1a0c03]">{live}</span>
        ) : null}
      </button>
      {coarse ? (
        <span className="mt-0.5 font-cond text-[10px] uppercase leading-none tracking-wider text-muted text-stroke">{info[lang === "ru" ? "ru" : "en"]}</span>
      ) : (
        <span className="mt-0.5 rounded bg-black/50 px-1.5 font-mono text-[10px] uppercase leading-none tracking-wider text-muted">{info.key}</span>
      )}
    </div>
  );
}, (a, b) => a.i === b.i && a.cd === b.cd && a.max === b.max && a.live === b.live && a.size === b.size && a.coarse === b.coarse && a.lang === b.lang && a.onAbility === b.onAbility);

/** Временные значки способностей (потом заменим картинками). */
const AbilityIcon = memo(function AbilityIcon({ i, size }: { i: number; size: number }) {
  const c = "#1a0c03";
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className="relative" aria-hidden fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      {i === 0 ? (
        <>
          <circle cx="8" cy="16" r="3" fill={c} stroke="none" />
          <path d="M14 9a10 10 0 0 1 0 14" />
          <path d="M19 6a14 14 0 0 1 0 20" />
          <path d="M24 3.5a18 18 0 0 1 0 25" />
        </>
      ) : i === 1 ? (
        <>
          {/* Три ракеты веером, с дымом. */}
          <path d="M6 27c1-4 2-7 4-10" strokeWidth="1.8" opacity="0.6" />
          <path d="M16 28v-9" strokeWidth="1.8" opacity="0.6" />
          <path d="M26 27c-1-4-2-7-4-10" strokeWidth="1.8" opacity="0.6" />
          <path d="M9 17l1.5-9 3 1.5-3 8.5z" fill={c} />
          <path d="M14 19V7.5L16 4l2 3.5V19z" fill={c} />
          <path d="M23 17l-1.5-9-3 1.5 3 8.5z" fill={c} />
        </>
      ) : (
        <>
          <path d="M16 3v11" />
          <path d="M11 9l5 5 5-5" />
          <path d="M3 22h7l2-3 3 5 3-5 2 3h9" />
          <path d="M8 28l3-3M24 28l-3-3" />
        </>
      )}
    </svg>
  );
});

const MoveHint = memo(function MoveHint({ lang, coarse }: { lang: Lang; coarse: boolean }) {
  return (
    <div className="pointer-events-none absolute bottom-[26%] left-1/2 -translate-x-1/2 text-center fade-in">
      {coarse ? (
        <div className="relative mx-auto size-24 rounded-full border-2 border-fg/70 bg-fg/10">
          <div className="nudge-knob absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg" />
        </div>
      ) : (
        <div className="mx-auto grid w-max grid-cols-3 gap-1">
          <span />
          <Key k="W" />
          <span />
          <Key k="A" />
          <Key k="S" />
          <Key k="D" />
        </div>
      )}
      <p className="mt-3 font-cond text-sm uppercase tracking-[0.18em] text-fg text-stroke">{coarse ? t("nudge", lang) : lang === "ru" ? "Двигайтесь — стрельба автоматическая" : "Move — shooting is automatic"}</p>
    </div>
  );
});

function Key({ k }: { k: string }) {
  return <span className="grid size-10 place-items-center rounded-lg border border-fg/40 bg-black/50 font-display text-fg shadow-[0_3px_0_rgba(255,255,255,0.15)]">{k}</span>;
}
