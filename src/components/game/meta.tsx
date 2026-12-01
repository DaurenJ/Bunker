// Экраны реиграбельности: угроза, ежедневные задания и награда за вход, снаряжение, рекорды, событие уровня.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Gift, Lock, Skull } from "lucide-react";
import { useGameStore } from "@/game/store";
import { soft, WEAPON_COPY, type Lang } from "@/game/copy";
import { ACHIEVEMENTS } from "@/game/achievements";
import { DAILY_CHEST, KITS, STREAK_REWARD, TASK_TEXT, THREATS, dayNumber, freshDaily, loginOffer, modDef, threatDef, type DailyTask } from "@/game/runmods";
import { STAGE_COUNT } from "@/game/stages";
import { cn } from "@/lib/utils";
import { TokenIcon, UpgradeGlyph } from "./icons";

type Sfx = { click?: () => void; buy?: () => void };

/* ───────────── Уровень угрозы ───────────── */

export function ThreatSkulls({ t, size = 12 }: { t: number; size?: number }) {
  const c = threatDef(t).color;
  return (
    <span className="inline-flex gap-0.5">
      {THREATS.map((_, i) => (
        <Skull key={i} style={{ width: size, height: size, color: i <= t ? c : "rgba(255,255,255,0.18)" }} strokeWidth={2.4} />
      ))}
    </span>
  );
}

/** Переключатель угрозы в главном меню. Показывается, когда открыт хотя бы второй уровень. */
export function ThreatPicker({ sfx }: { sfx: Sfx }) {
  const meta = useGameStore((s) => s.meta);
  const setMeta = useGameStore((s) => s.setMeta);
  const lang = meta.settings.lang;
  if (meta.threatMax <= 0) return null;
  const t = Math.min(meta.threat, meta.threatMax);
  const def = threatDef(t);
  const go = (d: number) => {
    const next = Math.max(0, Math.min(meta.threatMax, t + d));
    if (next === t) return;
    sfx.click?.();
    setMeta({ ...meta, threat: next });
  };
  return (
    <div className="glass flex w-full items-center justify-between rounded-xl px-1.5 py-1">
      <button type="button" className="icon-btn !size-9 disabled:opacity-25" disabled={t <= 0} onClick={() => go(-1)} aria-label="-">
        <ChevronLeft className="size-5" />
      </button>
      <div className="flex flex-col items-center leading-none">
        <span className="font-cond text-[10px] uppercase tracking-[0.2em] text-muted">{lang === "ru" ? "Угроза" : "Threat"}</span>
        <span className="mt-1 font-display text-base" style={{ color: def.color }}>
          {def.name[lang]}
        </span>
        <span className="mt-1">
          <ThreatSkulls t={t} size={10} />
        </span>
      </div>
      <button type="button" className="icon-btn !size-9 disabled:opacity-25" disabled={t >= meta.threatMax} onClick={() => go(1)} aria-label="+">
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}

/* ───────────── Ежедневное ───────────── */

export function taskText(t: DailyTask, lang: Lang) {
  return TASK_TEXT[t.kind][lang].replace("{n}", String(t.goal));
}

/** Есть ли что забрать сегодня: награда за вход, выполненное задание или сундук. */
export function useDailyBadge() {
  const meta = useGameStore((s) => s.meta);
  const d = freshDaily(meta.daily, meta.threatMax);
  const offer = loginOffer(d);
  const ready = d.tasks.some((t) => t.prog >= t.goal && !t.claimed);
  const chest = !d.chest && d.tasks.length > 0 && d.tasks.every((t) => t.claimed);
  return !!offer || ready || chest;
}

function useCountdown() {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function DailyOverlay({ onBack, sfx }: { onBack: () => void; sfx: Sfx }) {
  const meta = useGameStore((s) => s.meta);
  const setMeta = useGameStore((s) => s.setMeta);
  const lang = meta.settings.lang;
  const ru = lang === "ru";
  const daily = freshDaily(meta.daily, meta.threatMax);
  const offer = loginOffer(daily);
  const left = useCountdown();
  const [pop, setPop] = useState<{ n: number; id: number } | null>(null);

  // Сохраняем задания на сегодня, если день сменился.
  useEffect(() => {
    if (meta.daily !== daily) setMeta({ ...meta, daily });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daily.day]);

  const give = (n: number, next: typeof daily) => {
    sfx.buy?.();
    setMeta({ ...meta, tokens: meta.tokens + n, tokensEarned: meta.tokensEarned + n, daily: next });
    setPop({ n, id: Date.now() });
  };
  const claimLogin = () => {
    if (!offer) return;
    give(offer.reward, { ...daily, streak: offer.streak, loginDay: dayNumber() });
  };
  const claimTask = (i: number) => {
    const t = daily.tasks[i];
    if (!t || t.claimed || t.prog < t.goal) return;
    give(t.reward, { ...daily, tasks: daily.tasks.map((x, k) => (k === i ? { ...x, claimed: true } : x)) });
  };
  const allClaimed = daily.tasks.length > 0 && daily.tasks.every((t) => t.claimed);
  const claimChest = () => {
    if (!allClaimed || daily.chest) return;
    give(DAILY_CHEST, { ...daily, chest: true });
  };
  const streakNow = offer ? offer.streak : Math.max(1, daily.streak);
  const dayInCycle = ((streakNow - 1) % 7) + 1;

  return (
    <Wrap>
      <h2 className="title-fire rise-in font-display text-4xl uppercase sm:text-5xl short:text-3xl">{ru ? "Ежедневное" : "Daily"}</h2>
      <div className="mt-1 font-cond text-xs uppercase tracking-[0.2em] text-muted">
        {ru ? "Новые задания через" : "New tasks in"} <span className="tabular-nums text-fg">{left}</span>
      </div>

      {/* Серия входов */}
      <div className="glass mt-4 w-full rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-cond text-xs uppercase tracking-[0.18em] text-muted">{ru ? "Серия входов" : "Login streak"}</span>
          <span className="font-display text-sm text-accent-2">
            {ru ? "День" : "Day"} {streakNow}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {STREAK_REWARD.map((r, i) => {
            const day = i + 1;
            const got = day < dayInCycle || (day === dayInCycle && !offer);
            const today = day === dayInCycle && !!offer;
            return (
              <div
                key={i}
                className={cn(
                  "flex flex-col items-center rounded-lg border py-1.5",
                  today ? "border-accent-2 bg-accent-2/15 pulse-soft" : got ? "border-ok/40 bg-ok/10" : "border-white/8 bg-black/30",
                )}
              >
                <span className="font-cond text-[9px] uppercase text-muted">{day}</span>
                {got ? <Check className="my-0.5 size-4 text-ok" /> : day === 7 ? <Gift className="my-0.5 size-4 text-accent-2" /> : <TokenIcon size={16} className="my-0.5" />}
                <span className="font-display text-[10px] text-fg">{r}</span>
              </div>
            );
          })}
        </div>
        {offer ? (
          <button type="button" className="btn-game mt-3 w-full !h-11 !text-base" onClick={claimLogin}>
            <TokenIcon size={20} />
            {ru ? `Забрать ${offer.reward}` : `Claim ${offer.reward}`}
          </button>
        ) : (
          <p className="mt-2 text-center text-xs text-muted">{ru ? "Возвращайтесь завтра — награда растёт каждый день подряд." : "Come back tomorrow — the reward grows every day in a row."}</p>
        )}
      </div>

      {/* Задания */}
      <div className="mt-3 w-full space-y-2">
        {daily.tasks.map((t, i) => {
          const ready = t.prog >= t.goal && !t.claimed;
          return (
            <div key={i} className={cn("glass card-up flex items-center gap-3 rounded-2xl p-3 text-left", ready ? "border-accent-2/50" : "")} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[14px] leading-tight text-fg">{soft(taskText(t, lang))}</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="bar-track h-1.5 flex-1 rounded-full">
                    <div className="bar-fill rounded-full" style={{ width: `${Math.min(1, t.prog / t.goal) * 100}%`, background: "linear-gradient(90deg,#ff8a2a,#ffd25a)" }} />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-muted">
                    {Math.min(t.prog, t.goal)}/{t.goal}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={!ready}
                onClick={() => claimTask(i)}
                className={cn(
                  "flex h-10 min-w-[70px] shrink-0 items-center justify-center gap-1 rounded-xl px-2 font-display text-sm transition-transform active:scale-95",
                  t.claimed ? "bg-white/5 text-ok" : ready ? "bg-gradient-to-b from-[#ffd27a] to-[#f2681c] text-accent-fg shadow-[0_3px_0_#8a3208]" : "bg-white/5 text-subtle",
                )}
              >
                {t.claimed ? (
                  <Check className="size-4" />
                ) : (
                  <>
                    <TokenIcon size={14} />
                    {t.reward}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Сундук за все задания */}
      <button
        type="button"
        disabled={!allClaimed || daily.chest}
        onClick={claimChest}
        className={cn(
          "mt-3 flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-transform active:scale-[0.98]",
          daily.chest ? "border-ok/30 bg-ok/5" : allClaimed ? "border-accent-2/60 bg-accent-2/15 glow-ready" : "border-white/8 bg-black/30",
        )}
      >
        <Gift className={cn("size-8 shrink-0", daily.chest ? "text-ok" : allClaimed ? "text-accent-2" : "text-subtle")} />
        <div className="min-w-0 flex-1">
          <div className="font-display text-sm text-fg">{ru ? "Сундук дня" : "Daily chest"}</div>
          <div className="text-xs text-muted">{daily.chest ? (ru ? "Получен. До завтра!" : "Claimed. See you tomorrow!") : ru ? "Выполните все три задания" : "Complete all three tasks"}</div>
        </div>
        {!daily.chest ? (
          <span className="flex items-center gap-1 font-display text-accent-2">
            <TokenIcon size={16} />
            {DAILY_CHEST}
          </span>
        ) : null}
      </button>

      <button type="button" className="btn-ghost mt-4 w-full max-w-xs" onClick={onBack}>
        <ChevronLeft className="size-4" />
        {ru ? "Назад" : "Back"}
      </button>
      {pop ? (
        <div key={pop.id} className="float-up pointer-events-none fixed left-1/2 top-1/3 z-50 flex items-center gap-2 rounded-full border border-accent-2/40 bg-black/70 px-5 py-2">
          <TokenIcon size={24} />
          <span className="font-display text-2xl text-accent-2">+{pop.n}</span>
        </div>
      ) : null}
    </Wrap>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="fade-in absolute inset-0 z-30 flex justify-center overflow-y-auto scroll-thin bg-[rgba(8,6,10,0.86)] pt-[max(1.25rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-center backdrop-blur-[3px]">
      <div className="my-auto flex w-full max-w-md flex-col items-center py-2">{children}</div>
    </div>
  );
}

/* ───────────── Снаряжение ───────────── */

export function KitPicker({ sfx }: { sfx: Sfx }) {
  const meta = useGameStore((s) => s.meta);
  const setMeta = useGameStore((s) => s.setMeta);
  const lang = meta.settings.lang;
  const ru = lang === "ru";
  const pick = (id: (typeof KITS)[number]["id"] | null) => {
    sfx.click?.();
    setMeta({ ...meta, kit: meta.kit === id ? null : id });
  };
  return (
    <div className="glass w-full rounded-2xl p-3 text-left">
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[15px] text-fg">{ru ? "Снаряжение" : "Loadout"}</span>
        <span className="font-cond text-[10px] uppercase tracking-[0.16em] text-muted">{ru ? "второе оружие на старте" : "second starting weapon"}</span>
      </div>
      <div className="mt-2 grid grid-cols-6 gap-1.5 sm:flex sm:gap-2">
        {KITS.map((k) => {
          const open = meta.achievements.includes(k.need);
          const on = meta.kit === k.id;
          const need = ACHIEVEMENTS.find((a) => a.id === k.need);
          return (
            <button
              key={k.id}
              type="button"
              disabled={!open}
              onClick={() => pick(k.id)}
              title={open ? WEAPON_COPY[k.id]?.name[lang] : need?.hint[lang]}
              className={cn(
                "relative grid aspect-square place-items-center rounded-xl border transition-transform active:scale-95 sm:size-12",
                on ? "border-accent-2 bg-accent-2/20 shadow-[0_0_14px_rgba(255,194,71,0.35)]" : open ? "border-white/12 bg-white/5" : "border-white/5 bg-black/30",
              )}
            >
              {open ? <UpgradeGlyph id={k.id} size={22} className={on ? "text-accent-2" : "text-fg"} /> : <Lock className="size-4 text-subtle" />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">
        {meta.kit
          ? `${ru ? "С собой" : "Bringing"}: ${WEAPON_COPY[meta.kit]?.name[lang]}`
          : ru
            ? "Открывается за награды. Нажмите на оружие, чтобы взять его в новый забег."
            : "Unlocked by awards. Tap a weapon to bring it into the next run."}
      </p>
    </div>
  );
}

/* ───────────── Рекорды ───────────── */

export function RecordsPanel() {
  const meta = useGameStore((s) => s.meta);
  const lang = meta.settings.lang;
  const ru = lang === "ru";
  const fmt = (s: number) => (s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "—");
  return (
    <div className="w-full space-y-2">
      {THREATS.map((t, i) => {
        const r = meta.records[i];
        const open = i <= meta.threatMax;
        return (
          <div key={i} className={cn("card-up rounded-2xl border p-3 text-left", open ? "glass" : "border-white/5 bg-black/30 opacity-60")} style={{ animationDelay: `${i * 40}ms` }}>
            <div className="flex items-center justify-between">
              <span className="font-display text-[15px]" style={{ color: open ? t.color : undefined }}>
                {t.name[lang]}
              </span>
              <ThreatSkulls t={i} size={11} />
            </div>
            {open && r ? (
              <div className="mt-2 grid grid-cols-4 gap-1.5 text-center">
                <Cell label={ru ? "Счёт" : "Score"} value={r.score ? r.score.toLocaleString() : "—"} />
                <Cell label={ru ? "Уровень" : "Stage"} value={r.stage ? `${r.stage}/${STAGE_COUNT}` : "—"} />
                <Cell label={ru ? "Серия" : "Combo"} value={r.combo ? `×${r.combo}` : "—"} />
                <Cell label={ru ? "Победа" : "Win"} value={fmt(r.winTime)} />
              </div>
            ) : (
              <p className="mt-1 text-xs text-muted">{ru ? "Откроется после победы на предыдущей угрозе" : "Unlocks after a win on the previous threat"}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-black/30 px-1 py-1.5">
      <div className="truncate font-cond text-[9px] uppercase tracking-[0.12em] text-muted">{label}</div>
      <div className="mt-0.5 truncate font-display text-[13px] tabular-nums text-fg">{value}</div>
    </div>
  );
}

/* ───────────── Событие уровня в бою ───────────── */

/** Карточка события при входе на уровень, потом — маленький значок под блоком уровня. */
export function ModReveal() {
  const mod = useGameStore((s) => s.hud.mod);
  const stage = useGameStore((s) => s.hud.stage);
  const lang = useGameStore((s) => s.meta.settings.lang);
  const [show, setShow] = useState<{ id: string; key: number } | null>(null);
  const last = useRef<string>("");
  useEffect(() => {
    const key = `${stage}:${mod ?? ""}`;
    if (key === last.current) return;
    last.current = key;
    if (!mod) return;
    // Карточка — после баннера с названием уровня.
    // Карточка — после баннера с названием уровня, чтобы они не наслаивались.
    const t1 = window.setTimeout(() => setShow({ id: mod, key: Date.now() }), 2300);
    const t2 = window.setTimeout(() => setShow(null), 6100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [mod, stage]);
  const def = show ? modDef(show.id) : null;
  if (!def) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[44%] flex justify-center px-4 short:top-[34%]">
      <div key={show!.key} className="pop-in glass flex max-w-sm items-center gap-3 rounded-2xl py-2.5 pl-3 pr-4" style={{ borderColor: def.color + "88", boxShadow: `0 0 30px ${def.color}33` }}>
        <span className="text-3xl leading-none">{def.icon}</span>
        <div className="text-left">
          <div className="font-cond text-[10px] uppercase tracking-[0.22em] text-muted">{lang === "ru" ? "Событие уровня" : "Stage event"}</div>
          <div className="font-display text-base leading-tight" style={{ color: def.color }}>
            {def.name[lang]}
          </div>
          <div className="text-xs text-fg/85">{def.desc[lang]}</div>
        </div>
      </div>
    </div>
  );
}

/** Маленький значок события под блоком уровня. */
export function ModChip({ lang }: { lang: Lang }) {
  const mod = useGameStore((s) => s.hud.mod);
  const def = modDef(mod);
  if (!def) return null;
  return (
    <div className="hud-chip mt-1.5 flex max-w-[60vw] items-center gap-1 truncate rounded-full px-2.5 py-0.5 text-[11px] font-medium" style={{ color: def.color }} title={def.desc[lang]}>
      <span>{def.icon}</span>
      <span className="truncate">{def.name[lang]}</span>
    </div>
  );
}
