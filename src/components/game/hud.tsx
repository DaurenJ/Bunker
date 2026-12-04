// Игровой HUD: здоровье и опыт, уровень и враги, счёт и серия, оружие, дробь, баннеры.
import { useEffect, useRef, useState } from "react";
import { Pause, Skull } from "lucide-react";
import { useGameStore } from "@/game/store";
import { t, WEAPON_COPY, type Lang } from "@/game/copy";
import { STAGE_COUNT } from "@/game/stages";
import { cn } from "@/lib/utils";
import { TokenIcon, UpgradeGlyph } from "./icons";
import { ModChip, ModReveal, ThreatSkulls } from "./meta";
import type { WeaponLoadout } from "@/game/types";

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

export function Hud({ onPause, onSkill, onPower, coarse }: { onPause: () => void; onSkill?: () => void; onPower?: (i: number) => void; coarse?: boolean }) {
  const hud = useGameStore((s) => s.hud);
  const screen = useGameStore((s) => s.screen);
  const lang = useGameStore((s) => s.meta.settings.lang);
  const ru = lang === "ru";
  const hp = Math.max(0, Math.min(1, hud.hp / Math.max(1, hud.maxHp)));
  const xp = hud.xpNext > 0 ? Math.max(0, Math.min(1, hud.xp / hud.xpNext)) : 0;
  const low = hp < 0.34;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none pt-[max(10px,env(safe-area-inset-top))] pr-[max(10px,env(safe-area-inset-right))] pb-[max(10px,env(safe-area-inset-bottom))] pl-[max(10px,env(safe-area-inset-left))] sm:p-4">
      {/* Верхняя полоса */}
      <div className="flex items-start justify-between gap-2">
        {/* Здоровье и опыт */}
        <div className="hud-chip flex w-[58%] max-w-[300px] min-w-0 items-center sm:w-[44%] gap-2.5 rounded-2xl p-2 pr-3 sm:gap-3 sm:p-2.5">
          <LevelBadge level={hud.level} xp={xp} />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-baseline justify-between font-mono leading-none">
              <span className={cn("text-[10px] uppercase tracking-[0.16em]", low ? "text-danger pulse-soft" : "text-muted")}>{t("hp", lang)}</span>
              <span className="text-[13px] font-bold tabular-nums text-fg">
                {Math.ceil(hud.hp)}
                <span className="text-[10px] text-muted">/{hud.maxHp}</span>
              </span>
            </div>
            <div className="bar-track h-3 rounded-[5px] sm:h-3.5">
              <div className="bar-ghost" style={{ width: `${hp * 100}%` }} />
              <div
                className="bar-fill rounded-[5px]"
                style={{
                  width: `${hp * 100}%`,
                  background: low ? "linear-gradient(90deg,#b3121c,#ff4b4b)" : hp < 0.6 ? "linear-gradient(90deg,#d65a16,#ffb13c)" : "linear-gradient(90deg,#2fa84f,#8ef07a)",
                }}
              />
              <div className="bar-ticks" />
            </div>
            <div className="bar-track h-1.5 rounded-full">
              <div className="bar-fill rounded-full" style={{ width: `${xp * 100}%`, background: "linear-gradient(90deg,#2b8fff,#6fd3ff)" }} />
            </div>
          </div>
        </div>

        {/* Уровень: на узком экране — второй строкой по центру */}
        <div className="absolute left-1/2 top-[calc(max(10px,env(safe-area-inset-top))+66px)] -translate-x-1/2 sm:static sm:flex sm:min-w-0 sm:flex-1 sm:translate-x-0 sm:justify-center">
          <StageBlock lang={lang} />
        </div>

        {/* Счёт и пауза */}
        <div className="flex items-start gap-1.5 sm:gap-2">
          <div className="hud-chip rounded-2xl px-2.5 py-1.5 text-right sm:px-3">
            <div className="font-mono text-[17px] font-bold leading-none tabular-nums text-fg sm:text-xl">{hud.score.toLocaleString(ru ? "ru-RU" : "en-US")}</div>
            <div className="mt-1 flex items-center justify-end gap-1 font-mono text-[11px] leading-none tabular-nums text-muted">
              <Skull className="size-3" strokeWidth={2} />
              {hud.kills}
            </div>
          </div>
          <button type="button" onClick={onPause} className="hud-chip icon-btn pointer-events-auto" aria-label={t("pause", lang)}>
            <Pause className="size-5" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <BossBar lang={lang} />
      {screen !== "levelup" ? (
        <>
          <Banner />
          <ModReveal />
        </>
      ) : null}
      <ComboMeter lang={lang} />
      {screen === "playing" ? <GradeCard lang={lang} /> : null}
      <RewardPop lang={lang} />

      {hud.nudge && screen === "playing" ? <MoveHint lang={lang} coarse={!!coarse} /> : null}

      {hud.ghost ? (
        <p className="absolute inset-x-0 top-[38%] text-center font-display text-lg text-muted text-stroke">
          {ru ? "Вы погибли — наблюдаете за командой" : "You fell — spectating"}
        </p>
      ) : null}

      {/* Справа внизу: дробь и вокруг неё кнопки оружия; левый нижний угол свободен для пальца. */}
      {!hud.ghost ? (
        <div className="absolute bottom-[max(12px,env(safe-area-inset-bottom))] right-[max(10px,env(safe-area-inset-right))] sm:right-4">
          <WeaponArc weapons={hud.weapons} lang={lang} coarse={!!coarse} onPower={onPower} />
          <SkillButton onSkill={onSkill} coarse={!!coarse} lang={lang} />
        </div>
      ) : null}
    </div>
  );
}

function LevelBadge({ level, xp }: { level: number; xp: number }) {
  const prev = useRef(level);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (level > prev.current) setBump((b) => b + 1);
    prev.current = level;
  }, [level]);
  const R = 19;
  const C = 2 * Math.PI * R;
  return (
    <div key={bump} className={cn("relative grid size-11 shrink-0 place-items-center sm:size-12", bump ? "pop-in" : "")}>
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
}

function StageBlock({ lang }: { lang: Lang }) {
  const hud = useGameStore((s) => s.hud);
  const ru = lang === "ru";
  const boss = hud.phase === "boss" || hud.phase === "warn";
  const total = Math.max(1, hud.left + 0);
  const maxRef = useRef({ stage: 0, max: 1 });
  if (maxRef.current.stage !== hud.stage || hud.left > maxRef.current.max) maxRef.current = { stage: hud.stage, max: Math.max(1, hud.left) };
  const prog = hud.phase === "wave" && hud.left > 0 ? 1 - total / Math.max(1, maxRef.current.max) : boss ? 1 : 1;
  return (
    <div className="flex min-w-0 flex-col items-center">
      <div className={cn("hud-chip flex flex-col items-center rounded-2xl px-3 py-1.5 sm:px-4", boss ? "border-danger/50" : "")}>
        <div className="flex items-center gap-1.5 font-cond text-[10px] uppercase leading-none tracking-[0.2em] text-muted sm:text-[11px]">
          {boss ? <Skull className="size-3 text-danger" strokeWidth={2.2} /> : null}
          <span>{ru ? "Уровень" : "Stage"}</span>
          <span className="font-bold text-fg">
            {hud.stage}
            <span className="text-muted">/{STAGE_COUNT}</span>
          </span>
        </div>
        <div className="mt-1 max-w-[60vw] truncate font-display text-[13px] leading-tight text-accent-2 sm:max-w-none sm:text-base">{hud.stageName}</div>
        {hud.threat > 0 ? (
          <div className="mt-1">
            <ThreatSkulls t={hud.threat} size={9} />
          </div>
        ) : null}
        <div className="mt-1.5 flex gap-[3px]">
          {Array.from({ length: STAGE_COUNT }, (_, i) => (
            <span
              key={i}
              className="h-1 w-1.5 rounded-full sm:w-2"
              style={{ background: i + 1 < hud.stage ? "#ff8a2a" : i + 1 === hud.stage ? "#fff1d0" : "rgba(255,255,255,0.14)" }}
            />
          ))}
        </div>
      </div>
      {hud.phase === "wave" && hud.left > 0 ? (
        <div className="mt-1.5 flex w-28 items-center gap-1.5 sm:w-36">
          <div className="bar-track h-1.5 flex-1 rounded-full">
            <div className="bar-fill rounded-full" style={{ width: `${Math.max(0, Math.min(1, prog)) * 100}%`, background: "linear-gradient(90deg,#ff6a2a,#ffc247)" }} />
          </div>
          <span className="font-mono text-[10px] tabular-nums text-muted text-stroke">{hud.left}</span>
        </div>
      ) : null}
      {hud.phase === "warn" ? (
        <div className="mt-1.5 font-cond text-xs font-bold uppercase tracking-[0.2em] text-danger pulse-soft text-stroke">{ru ? "Босс близко" : "Boss incoming"}</div>
      ) : null}
      {hud.goal ? (
        <div className="hud-chip mt-1.5 max-w-[60vw] truncate rounded-full px-3 py-1 text-[11px] font-medium text-accent-2">{hud.goal}</div>
      ) : null}
      <ModChip lang={lang} />
    </div>
  );
}

function BossBar({ lang }: { lang: Lang }) {
  const hud = useGameStore((s) => s.hud);
  if (!(hud.bossMax > 0 && hud.bossHp > 0)) return null;
  const k = Math.max(0, Math.min(1, hud.bossHp / hud.bossMax));
  return (
    <div className="fade-in absolute inset-x-0 top-[calc(max(10px,env(safe-area-inset-top))+150px)] flex justify-center px-6 sm:top-[118px]">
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
}

function Banner() {
  const banner = useGameStore((s) => s.hud.banner);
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
    <div className="pointer-events-none absolute inset-x-0 top-[34%] flex justify-center px-4 sm:top-[30%] short:top-[40%]">
      <div key={shown.id} className="banner-in text-center">
        <div className="mx-auto mb-2 h-px w-48 bg-gradient-to-r from-transparent via-accent to-transparent" />
        <p className="title-fire font-display text-3xl uppercase sm:text-5xl">{shown.text}</p>
        <div className="mx-auto mt-2 h-px w-48 bg-gradient-to-r from-transparent via-accent to-transparent" />
      </div>
    </div>
  );
}

const GRADE_COLOR: Record<string, string> = { S: "#ffd34a", A: "#7be08a", B: "#6fc3ff", C: "#d8cdb8", D: "#ff7a6a" };

/** Оценка за только что пройденный этап: буква, разбор по пунктам и бонус к счёту. */
function GradeCard({ lang }: { lang: Lang }) {
  const g = useGameStore((s) => s.hud.grade);
  if (!g) return null;
  const ru = lang === "ru";
  const label = { hurt: ru ? "Без урона" : "No damage", combo: ru ? "Комбо" : "Combo", style: ru ? "Стиль" : "Style" };
  const color = GRADE_COLOR[g.letter] ?? "#fff";
  return (
    <div key={g.stage} className="grade-in pointer-events-none absolute left-[max(10px,env(safe-area-inset-left))] top-[26%] w-[164px] sm:left-5 sm:top-[24%] sm:w-[190px]">
      <div className="hud-chip rounded-2xl px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="font-cond text-[11px] font-bold uppercase leading-tight tracking-[0.16em] text-muted">
            {ru ? `Этап ${g.stage}` : `Stage ${g.stage}`}
            <br />
            {ru ? "оценка" : "grade"}
          </div>
          <div className="grade-letter font-display text-5xl leading-none text-stroke" style={{ color }}>
            {g.letter}
          </div>
        </div>
        <div className="mt-2 space-y-1.5">
          {g.lines.map((l) => (
            <div key={l.key}>
              <div className="flex justify-between font-cond text-[11px] font-bold uppercase leading-none tracking-wider text-fg">
                <span>{label[l.key]}</span>
                <span className="tabular-nums text-muted">
                  {l.pts}/{l.max}
                </span>
              </div>
              <div className="bar-track mt-1 h-1 rounded-full">
                <div className="bar-fill rounded-full" style={{ width: `${(l.pts / l.max) * 100}%`, background: color }} />
              </div>
            </div>
          ))}
        </div>
        {g.bonus > 0 ? (
          <div className="mt-2 text-right font-mono text-sm font-bold tabular-nums leading-none" style={{ color }}>
            +{g.bonus.toLocaleString(ru ? "ru-RU" : "en-US")}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ComboMeter({ lang }: { lang: Lang }) {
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
}

function RewardPop({ lang }: { lang: Lang }) {
  const reward = useGameStore((s) => s.reward);
  if (!reward) return null;
  return (
    <div key={reward.at} className="float-up absolute left-1/2 top-[56%] flex items-center gap-2 rounded-full border border-accent-2/40 bg-black/60 px-4 py-1.5 backdrop-blur">
      <TokenIcon size={20} />
      <span className="font-display text-lg text-accent-2">+{reward.n}</span>
      <span className="font-cond text-xs uppercase tracking-widest text-muted">{lang === "ru" ? "жетонов" : "tokens"}</span>
    </div>
  );
}

/** Места кнопок оружия вокруг дроби: ближняя четверть круга на 4, дальняя на 6 (угол от «влево» к «вверх»). */
const ARC: [number, number][] = [
  [1, 180], [1, 150], [1, 120], [1, 90],
  [2, 180], [2, 162], [2, 144], [2, 126], [2, 108], [2, 90],
];

function WeaponArc({ weapons, lang, coarse, onPower }: { weapons: WeaponLoadout[]; lang: Lang; coarse: boolean; onPower?: (i: number) => void }) {
  // Центр дроби относительно правого нижнего угла блока (кнопка + подпись под ней).
  const size = coarse ? 78 : 70;
  const cx = size / 2;
  const cy = size / 2 + 20;
  const btn = coarse ? 52 : 46;
  const rings = coarse ? [0, 104, 166] : [0, 94, 150];
  return (
    <>
      {weapons.filter((w) => w.id !== "pulse" && w.id !== "turret").slice(0, ARC.length).map((w, i) => {
        const [ring, deg] = ARC[i]!;
        const a = (deg * Math.PI) / 180;
        const r = rings[ring]!;
        const right = cx - Math.cos(a) * r - btn / 2;
        const bottom = cy + Math.sin(a) * r - btn / 2;
        return <PowerButton key={w.id} w={w} index={i} lang={lang} coarse={coarse} size={btn} style={{ right, bottom }} onPower={onPower} />;
      })}
    </>
  );
}

function PowerButton({ w, index, lang, coarse, size, style, onPower }: { w: WeaponLoadout; index: number; lang: Lang; coarse: boolean; size: number; style: { right: number; bottom: number }; onPower?: (i: number) => void }) {
  const cd = w.pcd ?? 0;
  const max = w.pmax ?? 1;
  const boost = (w.boost ?? 0) > 0;
  const ready = cd <= 0;
  const R = 23;
  const C = 2 * Math.PI * R;
  const pct = boost ? (w.boost ?? 0) / 5 : ready ? 1 : Math.max(0, Math.min(1, 1 - cd / Math.max(1, max)));
  const name = WEAPON_COPY[w.id]?.name[lang] ?? w.id;
  return (
    <button
      type="button"
      onClick={() => onPower?.(index)}
      aria-label={name}
      title={name}
      className={cn(
        "pointer-events-auto absolute grid place-items-center rounded-full border-2 transition-transform active:scale-90",
        boost ? "border-[#ffd27a] bg-[radial-gradient(circle_at_40%_30%,#ffb347,#c2410c_70%)] shadow-[0_0_18px_rgba(255,170,60,0.8)]" : ready ? "border-accent-2/80 bg-black/65" : "border-white/15 bg-black/70",
      )}
      style={{ width: size, height: size, right: style.right, bottom: style.bottom }}
    >
      <svg viewBox="0 0 52 52" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        {!ready || boost ? <circle cx="26" cy="26" r={R} fill="none" stroke={boost ? "#fff3c4" : "#ffb347"} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} /> : null}
      </svg>
      <UpgradeGlyph id={w.id} size={coarse ? 24 : 22} className={cn("relative", boost ? "text-[#2a1003]" : ready ? "text-accent-2" : "text-muted opacity-50")} />
      {!ready && !boost ? <span className="absolute inset-0 grid place-items-center font-display text-base text-fg text-stroke">{Math.ceil(cd)}</span> : null}
      <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 font-mono text-[10px] font-bold leading-none text-accent-fg">{w.level}</span>
      {w.mag != null && w.ammo != null && w.mag > 0 ? (
        <span className="absolute inset-x-2.5 bottom-1 h-[3px] overflow-hidden rounded-full bg-black/60">
          <span className="block h-full rounded-full bg-accent-2" style={{ width: `${Math.max(0, Math.min(1, w.ammo / w.mag)) * 100}%` }} />
        </span>
      ) : null}
      {!coarse && index < 8 ? <span className="absolute -bottom-1 -left-1 grid size-4 place-items-center rounded bg-black/70 font-mono text-[9px] text-muted">{index + 1}</span> : null}
    </button>
  );
}

function SkillButton({ onSkill, coarse, lang }: { onSkill?: () => void; coarse: boolean; lang: Lang }) {
  const cd = useGameStore((s) => s.hud.skillCd);
  const max = useGameStore((s) => s.hud.skillMax);
  const left = useGameStore((s) => s.hud.skillLeft);
  const ready = cd <= 0;
  const pct = max > 0 ? Math.max(0, Math.min(1, 1 - cd / max)) : 1;
  const R = 34;
  const C = 2 * Math.PI * R;
  const size = coarse ? "size-[78px]" : "size-[70px]";
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onSkill}
        className={cn("pointer-events-auto relative grid place-items-center rounded-full transition-transform active:scale-90", size, ready ? "glow-ready" : "")}
        style={{ background: ready ? "radial-gradient(circle at 40% 30%, #ffd27a, #ff7a1a 60%, #a33a06)" : "radial-gradient(circle at 40% 30%, #2a2630, #121016)" }}
        aria-label="skill"
      >
        <svg viewBox="0 0 76 76" className="absolute inset-0 size-full -rotate-90">
          <circle cx="38" cy="38" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
          {!ready ? <circle cx="38" cy="38" r={R} fill="none" stroke="#ffb347" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} /> : null}
        </svg>
        {ready ? (
          <svg viewBox="0 0 32 32" className="relative size-8 text-[#2a1003]" aria-hidden>
            <circle cx="9" cy="16" r="3" fill="currentColor" />
            <circle cx="17" cy="9" r="2.6" fill="currentColor" />
            <circle cx="17" cy="23" r="2.6" fill="currentColor" />
            <circle cx="24" cy="14" r="2.2" fill="currentColor" />
            <circle cx="25" cy="21" r="2" fill="currentColor" />
            <circle cx="18" cy="16" r="2.4" fill="currentColor" />
          </svg>
        ) : (
          <span className="relative font-display text-xl text-fg">{left > 0 ? Math.ceil(left) : Math.ceil(cd)}</span>
        )}
      </button>
      {!coarse ? (
        <span className="mt-1 rounded bg-black/50 px-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">F</span>
      ) : (
        <span className="mt-1 font-cond text-[10px] uppercase tracking-widest text-muted text-stroke">{lang === "ru" ? "Дробь" : "Blast"}</span>
      )}
    </div>
  );
}

function MoveHint({ lang, coarse }: { lang: Lang; coarse: boolean }) {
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
}

function Key({ k }: { k: string }) {
  return <span className="grid size-10 place-items-center rounded-lg border border-fg/40 bg-black/50 font-display text-fg shadow-[0_3px_0_rgba(255,255,255,0.15)]">{k}</span>;
}
