import type { ReactNode } from "react";
import { Bomb, Crosshair, Flame, Heart, Orbit, Pause, Rocket, RotateCcw, Skull, Star, Swords, Target, TowerControl, Trophy, Volume2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PASSIVE_COPY, WEAPON_COPY, t, type Lang } from "@/game/copy";
import { ACHIEVEMENTS } from "@/game/achievements";
import { clipSize } from "@/game/world";
import { useGameStore } from "@/game/store";
import type { DraftCard } from "@/game/types";
import { cn } from "@/lib/utils";
import { CARD, cardLabel } from "@/game/upgrades";
import { STAGE_COUNT } from "@/game/stages";

const WEAPON_ICON: Record<string, typeof Crosshair> = {
  pulse: Crosshair,
  mg: Target,
  bazooka: Rocket,
  orbit: Orbit,
  nova: Bomb,
  lance: Swords,
  well: Flame,
  arc: Zap,
  gl: Bomb,
  turret: TowerControl,
};

export function Hud({ onPause, onAchieve, onSkill }: { onPause: () => void; onAchieve: () => void; onSkill?: () => void; coarse?: boolean }) {
  const hud = useGameStore((s) => s.hud);
  const lang = useGameStore((s) => s.meta.settings.lang);
  const skillReady = hud.skillCd <= 0;
  const skillPct = hud.skillMax > 0 ? Math.max(0, Math.min(1, 1 - hud.skillCd / hud.skillMax)) : 1;
  const hp = Math.max(0, hud.hp / hud.maxHp);
  const xp = hud.xpNext > 0 ? hud.xp / hud.xpNext : 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 p-3 pt-[max(12px,env(safe-area-inset-top))] pr-[max(12px,env(safe-area-inset-right))] pb-[max(12px,env(safe-area-inset-bottom))] pl-[max(12px,env(safe-area-inset-left))] sm:p-5 sm:pt-[max(20px,env(safe-area-inset-top))]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 w-[42%] max-w-xs space-y-2">
          <div>
            <div className="mb-1 flex items-center justify-between font-mono text-xs tabular-nums text-fg">
              <Heart className="size-3.5 text-danger" strokeWidth={1.8} />
              <span>
                {Math.ceil(hud.hp)}/{hud.maxHp}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-fg transition-[width] duration-150" style={{ width: `${hp * 100}%` }} />
            </div>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between font-mono text-xs tabular-nums text-fg">
              <span className="flex items-center gap-1">
                <Star className="size-3.5 text-accent" strokeWidth={1.8} />
                {hud.level}
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent" style={{ width: `${xp * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1 font-mono text-2xl tabular-nums tracking-tight text-fg sm:text-3xl">
            {hud.bossName ? <Skull className="size-5 text-danger" strokeWidth={1.8} /> : null}
            <span>
              {hud.stage}
              <span className="text-base text-muted">/{hud.wavesTotal}</span>
            </span>
          </div>
          {hud.phase === "wave" && hud.left > 0 ? (
            <div className="font-mono text-[11px] tabular-nums text-muted">{lang === "ru" ? "врагов" : "enemies"} {hud.left}</div>
          ) : null}
          {hud.stageName ? <div className="text-[10px] uppercase tracking-[0.18em] text-muted">{hud.stageName}</div> : null}
        </div>

        <div className="flex items-start gap-2">
          <div className="text-right">
            <div className="flex items-center justify-end gap-1 font-mono text-lg tabular-nums text-fg">
              <Skull className="size-4 text-muted" strokeWidth={1.8} />
              <span>{hud.kills}</span>
              {hud.combo > 1 ? <span className="text-sm text-muted">×{hud.combo}</span> : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onAchieve}
            className="pointer-events-auto flex size-12 items-center justify-center rounded-[14px] border border-border bg-surface text-fg"
            aria-label="achievements"
          >
            <Trophy className="size-4" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={onPause}
            className="pointer-events-auto flex size-12 items-center justify-center rounded-[14px] border border-border bg-surface text-fg"
            aria-label="pause"
          >
            <Pause className="size-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {hud.nudge ? (
        <div className="pointer-events-none absolute bottom-[22%] left-1/2 -translate-x-1/2 text-center">
          <div className="relative mx-auto size-24 rounded-full border-2 border-fg/80 bg-fg/10">
            <div className="nudge-knob absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg" />
          </div>
          <p className="mt-3 text-sm font-medium text-fg">{t("nudge", lang)}</p>
        </div>
      ) : null}
      {hud.goal ? (
        <p className="mt-1 text-center text-xs font-medium tracking-wide text-fg/80">{hud.goal}</p>
      ) : null}

      {hud.banner ? (
        <p className="mt-4 text-center font-display text-xl font-semibold tracking-tight text-danger sm:text-2xl">
          {hud.banner}
        </p>
      ) : null}

      {hud.bossMax > 0 && hud.bossHp > 0 ? (
        <div className="mx-auto mt-3 w-full max-w-md">
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-danger">
            <span className="flex items-center gap-1">
              <Skull className="size-3.5" strokeWidth={1.8} />
              {hud.bossName ?? (lang === "ru" ? "Босс" : "Boss")}
            </span>
            <span className="font-mono tabular-nums">{Math.ceil((hud.bossHp / hud.bossMax) * 100)}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-danger transition-[width] duration-150" style={{ width: `${Math.max(0, (hud.bossHp / hud.bossMax) * 100)}%` }} />
          </div>
        </div>
      ) : null}

      {hud.ghost ? (
        <p className="mt-4 text-center font-display text-lg font-semibold text-muted">
          {lang === "ru" ? "Вы погибли — наблюдаете за командой" : "You fell — spectating"}
        </p>
      ) : null}

      {!hud.ghost ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] flex justify-center">
          <button
            type="button"
            onClick={onSkill}
            className="pointer-events-auto relative flex size-16 items-center justify-center overflow-hidden rounded-full border-2 border-accent font-mono text-sm tabular-nums text-fg"
            style={{ background: skillReady ? "#3d7dff" : "rgba(20,24,32,0.8)" }}
            aria-label="skill"
          >
            {!skillReady ? <span className="absolute inset-x-0 bottom-0 bg-white/20" style={{ height: `${skillPct * 100}%` }} /> : null}
            <span className="relative">{hud.skillLeft > 0 ? Math.ceil(hud.skillLeft) : skillReady ? "★" : Math.ceil(hud.skillCd)}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function SettingsOverlay({ onBack }: { onBack: () => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const settings = useGameStore((s) => s.meta.settings);
  const patch = useGameStore((s) => s.patchSettings);
  return (
    <Panel>
      <h2 className="font-display text-3xl font-semibold tracking-tight">{t("settings", lang)}</h2>
      <div className="mt-6 w-full max-w-sm space-y-5">
        <Slider label={t("master", lang)} value={settings.master} onChange={(v) => patch({ master: v })} />
        <Slider label={t("music", lang)} value={settings.music} onChange={(v) => patch({ music: v })} />
        <Slider label={t("sfx", lang)} value={settings.sfx} onChange={(v) => patch({ sfx: v })} />
        <label className="flex items-center justify-between text-sm text-fg">
          <span>{t("motion", lang)}</span>
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) => patch({ reducedMotion: e.target.checked })}
            className="size-4 accent-fg"
          />
        </label>
        <div className="flex items-center justify-between text-sm">
          <span>{t("lang", lang)}</span>
          <div className="flex gap-1">
            {(["ru", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => patch({ lang: l })}
                className={cn(
                  "h-9 rounded-[10px] px-3 text-xs uppercase tracking-wider",
                  settings.lang === l ? "bg-fg text-accent-fg" : "border border-border text-muted",
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Button className="mt-8" variant="ghost" onClick={onBack}>
        {t("back", lang)}
      </Button>
    </Panel>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="flex items-center gap-2 text-fg">
          <Volume2 className="size-3.5 text-muted" strokeWidth={1.8} />
          {label}
        </span>
        <span className="font-mono text-xs tabular-nums text-muted">{Math.round(value * 100)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-fg"
      />
    </label>
  );
}

export function PauseOverlay({
  onResume,
  onMenu,
  onSettings,
  onAchieve,
  fullscreen,
  onFullscreen,
}: {
  onResume: () => void;
  onMenu: () => void;
  onSettings: () => void;
  onAchieve: () => void;
  fullscreen?: boolean;
  onFullscreen?: () => void;
}) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const got = useGameStore((s) => s.meta.achievements.length);
  return (
    <Panel dim>
      <h2 className="font-display text-3xl font-semibold tracking-tight">{t("pause", lang)}</h2>
      <div className="mt-8 flex w-full max-w-xs flex-col gap-2">
        <Button size="lg" onClick={onResume}>
          {t("resume", lang)}
        </Button>
        <Button variant="ghost" onClick={onAchieve}>
          <Trophy className="size-4" strokeWidth={1.8} />
          {t("achievements", lang)} {got}/{ACHIEVEMENTS.length}
        </Button>
        <Button variant="ghost" onClick={onSettings}>
          {t("settings", lang)}
        </Button>
        <Button variant="ghost" onClick={onMenu}>
          {t("retry", lang)}
        </Button>
      </div>
      {onFullscreen ? (
        <Button variant="ghost" className="mt-3 w-full max-w-xs" onClick={onFullscreen}>
          {fullscreen ? t("exitFull", lang) : t("fullscreen", lang)}
        </Button>
      ) : null}
    </Panel>
  );
}

export function AchievementsOverlay({ onBack }: { onBack: () => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const have = useGameStore((s) => s.meta.achievements);
  return (
    <Panel dim>
      <h2 className="font-display text-3xl font-semibold tracking-tight">{t("achievements", lang)}</h2>
      <p className="mt-2 font-mono text-xs tabular-nums text-muted">
        {have.length}/{ACHIEVEMENTS.length}
      </p>
      <div className="mt-5 grid max-h-[58vh] w-full max-w-sm gap-2 overflow-y-auto pr-1 text-left">
        {ACHIEVEMENTS.map((a) => {
          const on = have.includes(a.id);
          return (
            <div key={a.id} className={cn("flex items-center gap-3 rounded-[16px] border border-border bg-surface px-3 py-2", on ? "" : "opacity-45")}>
              <Trophy className={cn("size-4 shrink-0", on ? "text-accent" : "text-muted")} strokeWidth={1.8} />
              <div className="min-w-0">
                <p className="font-display text-base font-semibold text-fg">{a.name[lang]}</p>
                <p className="text-xs text-muted">{a.hint[lang]}</p>
              </div>
            </div>
          );
        })}
      </div>
      <Button variant="ghost" className="mt-4" onClick={onBack}>
        {t("back", lang)}
      </Button>
    </Panel>
  );
}

export function AchievementToast() {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const toast = useGameStore((s) => s.toast);
  const item = ACHIEVEMENTS.find((a) => a.id === toast);
  if (!item) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-[18%] z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface/90 px-4 py-2 shadow-lg">
      <Trophy className="size-4 text-accent" strokeWidth={1.8} />
      <span className="font-display text-sm font-semibold text-fg">{item.name[lang]}</span>
    </div>
  );
}

export function LevelUpOverlay({ onPick }: { onPick: (i: number) => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const cards = useGameStore((s) => s.cards);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto w-full max-w-3xl rounded-[26px] border border-border bg-bg/92 p-3 backdrop-blur-sm">
        <p className="mb-2 text-center text-[11px] uppercase tracking-[0.24em] text-muted">
          {t("pick", lang)}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {cards.map((c, i) => (
            <UpgradeCard key={c.key} card={c} lang={lang} index={i} onPick={() => onPick(i)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function UpgradeCard({ card, lang, index, onPick }: { card: DraftCard; lang: Lang; index: number; onPick: () => void }) {
  const copy = card.passiveId && CARD[card.passiveId] ? CARD[card.passiveId] : card.weaponId ? WEAPON_COPY[card.weaponId] : card.passiveId ? PASSIVE_COPY[card.passiveId] : null;
  const style = card.passiveId === "back" || card.passiveId === "boots" || card.passiveId === "focus";
  return (
    <button
      type="button"
      onClick={onPick}
      className={
        style
          ? "rounded-[18px] border border-accent bg-surface p-3 text-left transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
          : "rounded-[18px] border border-border bg-surface p-3 text-left transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
      }
    >
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-muted">
        <span className="flex items-center gap-2">
          {style && card.passiveId ? <StyleMark id={card.passiveId} /> : null}
          {style ? t("style", lang) : t(card.rarity, lang)}
        </span>
        <span className="font-mono">{index + 1}</span>
      </div>
      <div className="mt-2 flex items-start gap-2">
        <UpgradeGlyph id={card.weaponId ?? card.passiveId ?? ""} />
        <div className="min-w-0">
          <h3 className="font-display text-sm font-semibold leading-tight tracking-tight text-fg">
            {copy?.name[lang] ?? (card.passiveId ? cardLabel(card.passiveId, lang) : card.key)}
          </h3>
          <p className="mt-1 text-[11px] leading-snug text-muted">{copy?.desc[lang]}</p>
        </div>
      </div>
      {card.weaponId === "mg" || card.weaponId === "gl" ? (
        <p className="mt-3 font-mono text-xs text-accent">
          L{card.level} · {clipSize(card.weaponId, card.level ?? 1)}
        </p>
      ) : card.level ? (
        <p className="mt-2 font-mono text-xs text-accent">{card.level} / 5</p>
      ) : null}
    </button>
  );
}

function UpgradeGlyph({ id }: { id: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden className="mt-0.5 shrink-0 text-accent">
      {id === "pulse" || id === "damage" || id === "c-sd" ? (
        <>
          <circle cx="12" cy="16" r="5.5" {...s} />
          <path d="M17.5 16 H28" {...s} />
        </>
      ) : id === "mg" || id === "multi" || id === "c-sx" ? (
        <path d="M5 9 H27 M5 16 H21 M5 23 H15" {...s} />
      ) : id === "bazooka" || id === "gl" || id === "nova" ? (
        <>
          <path d="M4 16 H18" {...s} />
          <path d="M16 10 L28 16 L16 22 Z" fill="currentColor" stroke="none" />
        </>
      ) : id === "orbit" ? (
        <>
          <circle cx="16" cy="16" r="4.5" {...s} />
          <path d="M16 3 V8 M25.5 23 L21.5 19.5 M6.5 23 L10.5 19.5" {...s} />
        </>
      ) : id === "lance" || id === "c-sp" ? (
        <>
          <path d="M3 16 H29" {...s} />
          <circle cx="11" cy="16" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="16" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </>
      ) : id === "well" ? (
        <path d="M16 4 C16 11 23 13 23 19 A7 7 0 1 1 9 19 C9 13 16 11 16 4 Z" {...s} />
      ) : id === "arc" ? (
        <path d="M6 6 L13 15 H9 L16 26 L20 15 H16 L26 6" {...s} />
      ) : id === "turret" ? (
        <>
          <path d="M5 24 H27 L23 15 H9 Z" {...s} />
          <path d="M16 15 V8 H25" {...s} />
        </>
      ) : id === "c-sr" || id === "haste" ? (
        <>
          <circle cx="16" cy="16" r="9" {...s} />
          <path d="M16 10 V16 L21 19" {...s} />
        </>
      ) : id === "c-ss" || id === "swift" ? (
        <path d="M5 10 L13 16 L5 22 M13 10 L21 16 L13 22 M21 10 L29 16 L21 22" {...s} />
      ) : id === "c-hp" || id === "hull" || id === "regen" ? (
        <path d="M16 27 C16 27 5 19 5 12 A6 6 0 0 1 16 11 A6 6 0 0 1 27 12 C27 19 16 27 16 27 Z" {...s} />
      ) : id === "c-sw" || id === "boots" ? (
        <path d="M7 23 H18 L24 15 H12 Z M20 15 L26 9" {...s} />
      ) : id === "magnet" ? (
        <path d="M9 6 V16 A7 7 0 0 0 23 16 V6 M9 6 H13 V14 M19 6 H23 V14" {...s} />
      ) : id === "back" ? (
        <>
          <circle cx="18" cy="16" r="5" {...s} />
          <path d="M4 16 L10 12 V20 Z" fill="currentColor" stroke="none" />
        </>
      ) : id === "focus" ? (
        <>
          <path d="M16 4 L26 16 L16 28 L6 16 Z" {...s} />
          <circle cx="16" cy="16" r="2" fill="currentColor" />
        </>
      ) : (
        <circle cx="16" cy="16" r="6" {...s} />
      )}
    </svg>
  );
}

function StyleMark({ id }: { id: string }) {
  if (id === "back") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <circle cx="9" cy="9" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 9 L6.5 7.2 L6.5 10.8 Z" fill="currentColor" />
      </svg>
    );
  }
  if (id === "boots") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <path d="M11 4 L6 9 L11 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 4 L10 9 L15 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path d="M9 2 L14 9 L9 16 L4 9 Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9" cy="9" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function GameOverOverlay({ onRetry }: { onRetry: () => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const run = useGameStore((s) => s.run);
  if (!run) return null;
  const ru = lang === "ru";
  const mins = Math.floor(run.time / 60);
  const secs = String(Math.floor(run.time % 60)).padStart(2, "0");
  return (
    <Panel>
      <h2 className={cn("relative font-display text-5xl font-bold tracking-tight", run.cleared ? "text-ok" : "text-danger")}>
        {run.cleared ? (ru ? "ПОБЕДА!" : "VICTORY!") : ru ? "ПОРАЖЕНИЕ" : "DEFEAT"}
      </h2>
      <p className="relative mt-2 text-sm text-muted">
        {run.cleared
          ? ru
            ? "Палуба удержана."
            : "The deck held."
          : ru
            ? `Волна ${run.wave} не зачтена — следующий заход с её начала. Оружие и уровень на месте.`
            : `Wave ${run.wave} did not count. The next try starts at its beginning, with your weapons and level.`}
      </p>
      {run.newBest ? <p className="relative mt-2 text-sm text-ok">{t("newBest", lang)}</p> : null}
      <div className="relative mt-6 grid w-full max-w-sm grid-cols-2 gap-3 text-sm">
        <Stat label={ru ? "Время" : "Time"} value={`${mins}:${secs}`} />
        <Stat label={t("score", lang)} value={run.score.toLocaleString()} />
        <Stat label={t("kills", lang)} value={String(run.kills)} />
        <Stat label={ru ? "Боссов побеждено" : "Bosses beaten"} value={`${run.bosses + (run.cleared ? 1 : 0)}`} />
        <Stat label={ru ? "Лучшая серия" : "Best combo"} value={String(run.combo)} />
        <Stat label={ru ? "Волна" : "Wave"} value={`${run.wave}/${STAGE_COUNT}`} />
        <Stat label={t("dmg", lang)} value={run.damage.toLocaleString()} />
        <Stat label={t("taken", lang)} value={run.taken.toLocaleString()} />
      </div>
      <div className="relative mt-8 flex w-full max-w-xs flex-col gap-2">
        <Button size="lg" onClick={onRetry}>
          <RotateCcw className="size-4" strokeWidth={1.8} />
          {run.cleared ? (ru ? "Играть снова" : "Play again") : ru ? "С начала волны" : "Retry wave"}
        </Button>
      </div>
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[16px] border border-border bg-surface-2 px-3 py-2">
      <div className="text-[10px] uppercase tracking-[0.16em] text-muted">{label}</div>
      <div className="mt-1 font-mono text-lg tabular-nums text-fg">{value}</div>
    </div>
  );
}

function Panel({ children, dim, clear }: { children: ReactNode; dim?: boolean; clear?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-20 flex items-center justify-center overflow-y-auto pt-[max(2rem,env(safe-area-inset-top))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] text-center",
        clear ? "bg-transparent" : dim ? "bg-bg/88" : "bg-bg/82",
      )}
    >
      <div className="my-auto flex w-full max-w-sm flex-col items-center">{children}</div>
    </div>
  );
}
