// Экраны поверх игры: главное меню, улучшения, обучение, настройки, пауза, достижения, выбор карты, итоги.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, CalendarCheck, Film, Home, Lock, Maximize, Minimize, Play, RotateCcw, Settings as Cog, Sparkles, Trophy, Wrench } from "lucide-react";
import { PASSIVE_COPY, WEAPON_COPY, soft, t, type Lang } from "@/game/copy";
import { baseLang, LOCALES } from "@/game/i18n";
import { ACHIEVEMENTS } from "@/game/achievements";
import { clipSize } from "@/game/world";
import { useGameStore } from "@/game/store";
import type { DraftCard } from "@/game/types";
import { cn } from "@/lib/utils";
import { CARD, cardLabel } from "@/game/upgrades";
import { SHOWN_STAGES, stageDef } from "@/game/stages";
import { PERKS, perkCostFor, perkLv, runRank } from "@/game/perks";
import { AchGlyph, TokenIcon, UpgradeGlyph } from "./game/icons";
import { KitPicker, RecordsPanel, ThreatSkulls } from "./game/meta";
import { taskText, useDailyBadge } from "./game/daily";
import { modDef, threatDef, type TaskKind } from "@/game/runmods";
import { Epilogue } from "./epilogue";
import { FINDS } from "@/game/sim/story";
import { asset } from "@/game/asset";

export { Hud } from "./game/hud";

type Sfx = { click?: () => void; buy?: () => void };

/* ───────────────────────── Общие элементы ───────────────────────── */

/** Цвета оценок за этапы — как на карточке в бою. */
const STAGE_GRADE_COLOR: Record<string, string> = { S: "#ffd34a", A: "#7be08a", B: "#6fc3ff", C: "#d8cdb8", D: "#ff7a6a" };

function Panel({ children, dim, wide }: { children: ReactNode; dim?: boolean; wide?: boolean }) {
  return (
    <div
      className={cn(
        "fade-in absolute inset-0 z-20 flex justify-center overflow-y-auto scroll-thin pt-[max(1.25rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-center",
        dim ? "bg-[rgba(8,6,10,0.78)] backdrop-blur-[3px]" : "menu-scrim",
      )}
    >
      <div className={cn("my-auto flex w-full flex-col items-center py-2", wide ? "max-w-2xl" : "max-w-md")}>{children}</div>
    </div>
  );
}

function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rise-in mb-5 short:mb-2">
      <h2 className="title-fire font-display text-4xl uppercase tracking-wide sm:text-5xl short:text-3xl">{children}</h2>
      {sub ? <div className="mt-2 font-cond text-sm uppercase tracking-[0.2em] text-muted">{sub}</div> : null}
    </div>
  );
}

function BackButton({ onClick, lang }: { onClick: () => void; lang: Lang }) {
  return (
    <button type="button" className="btn-ghost mt-5 w-full max-w-xs" onClick={onClick}>
      <ArrowLeft className="size-4" />
      {t("back", lang)}
    </button>
  );
}

function TokenBalance({ n, className }: { n: number; className?: string }) {
  return (
    <div className={cn("glass inline-flex items-center gap-2 rounded-full py-1.5 pl-2 pr-4", className)}>
      <TokenIcon size={22} />
      <span className="font-display text-lg tabular-nums text-accent-2">{n.toLocaleString()}</span>
    </div>
  );
}

function Embers({ n = 22 }: { n?: number }) {
  const list = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        left: (i * 37.3) % 100,
        delay: (i * 0.73) % 9,
        dur: 7 + ((i * 1.9) % 6),
        dx: ((i * 53) % 120) - 60,
        size: 2 + ((i * 7) % 4),
      })),
    [n],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {list.map((e, i) => (
        <span
          key={i}
          className="ember"
          style={{ left: `${e.left}%`, width: e.size, height: e.size, animationDelay: `${e.delay}s`, animationDuration: `${e.dur}s`, ["--dx" as string]: `${e.dx}px` }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── Главное меню ───────────────────────── */

export function MainMenu({
  onContinue,
  onNew,
  onPerks,
  onAchieve,
  onSettings,
  onHowTo,
  onStory,
  onDaily,
  saveStage,
  saveThreat,
  fullscreen,
  onFullscreen,
  sfx,
}: {
  onContinue: () => void;
  onNew: () => void;
  onPerks: () => void;
  onAchieve: () => void;
  onSettings: () => void;
  onHowTo: () => void;
  onStory?: () => void;
  onDaily: () => void;
  saveStage: number | null;
  saveThreat: number;
  fullscreen?: boolean;
  onFullscreen?: () => void;
  sfx: Sfx;
}) {
  const meta = useGameStore((s) => s.meta);
  const lang = meta.settings.lang;
  const ru = lang === "ru";
  const dailyBadge = useDailyBadge();
  const canBuy = PERKS.some((p) => perkLv(meta.perks, p.id) < p.max && meta.tokens >= perkCostFor(p.id, perkLv(meta.perks, p.id)));
  const click = (f: () => void) => () => {
    sfx.click?.();
    f();
  };
  return (
    <div className="fade-in absolute inset-0 z-20 flex flex-col overflow-y-auto scroll-thin menu-scrim pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
      <Embers />
      {/* Верхняя строка: жетоны и язык */}
      <div className="relative flex items-center justify-between">
        <TokenBalance n={meta.tokens} />
        <div className="flex gap-1.5">
          {onFullscreen ? (
            <button type="button" className="glass icon-btn" onClick={click(onFullscreen)} aria-label={fullscreen ? t("exitFull", lang) : t("fullscreen", lang)}>
              {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </button>
          ) : null}
        </div>
      </div>

      <div className="relative my-auto flex flex-col items-center py-6 text-center short:py-1">
        <h1 className="title-fire rise-in mt-2 font-display text-[44px] uppercase leading-[0.95] sm:text-7xl short:mt-0 short:text-[40px]" style={{ animationDelay: "60ms" }}>
          {ru ? "Прорыв" : "Breakthrough"}
        </h1>

        <div className="rise-in mt-8 flex w-full max-w-xs flex-col gap-3 short:mt-3 short:gap-2" style={{ animationDelay: "180ms" }}>
          {saveStage ? (
            <>
              <button type="button" className="btn-game w-full" onClick={click(onContinue)}>
                <Play className="size-5 fill-current" />
                {ru ? "Продолжить" : "Continue"}
              </button>
              <div className="-mt-1 flex items-center justify-center gap-2 font-cond text-xs uppercase tracking-[0.18em] text-muted">
                {ru ? "Уровень" : "Stage"} {saveStage}/{SHOWN_STAGES} · {stageDef(saveStage).name[lang]}
                {saveThreat > 0 ? <ThreatSkulls t={saveThreat} size={10} /> : null}
              </div>
              <button type="button" className="btn-ghost w-full" onClick={click(onNew)}>
                <RotateCcw className="size-4" />
                {ru ? "Новая игра" : "New game"}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn-game w-full" onClick={click(onNew)}>
                <Play className="size-5 fill-current" />
                {t("play", lang)}
              </button>
            </>
          )}
          <button type="button" className={cn("btn-ghost relative w-full", canBuy ? "border-accent-2/60" : "")} onClick={click(onPerks)}>
            <Wrench className="size-4" />
            {ru ? "Улучшения" : "Upgrades"}
            {canBuy ? <span className="absolute -right-1.5 -top-1.5 size-3 rounded-full bg-accent-2 shadow-[0_0_10px_#ffc247] pulse-soft" /> : null}
          </button>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className={cn("btn-ghost relative !h-12 !px-0 flex-col !gap-0.5 !text-[10px]", dailyBadge ? "border-accent-2/60" : "")} onClick={click(onDaily)}>
              <CalendarCheck className="size-4" />
              {ru ? "Задания" : "Daily"}
              {dailyBadge ? <span className="absolute -right-1.5 -top-1.5 size-3 rounded-full bg-accent-2 shadow-[0_0_10px_#ffc247] pulse-soft" /> : null}
            </button>
            <button type="button" className="btn-ghost !h-12 !px-0 flex-col !gap-0.5 !text-[10px]" onClick={click(onAchieve)}>
              <Trophy className="size-4" />
              {ru ? "Награды" : "Awards"}
            </button>
            <button type="button" className="btn-ghost !h-12 !px-0 flex-col !gap-0.5 !text-[10px]" onClick={click(onSettings)}>
              <Cog className="size-4" />
              {ru ? "Опции" : "Options"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Улучшения ───────────────────────── */

export function PerksOverlay({ onBack, sfx }: { onBack: () => void; sfx: Sfx }) {
  const meta = useGameStore((s) => s.meta);
  const setMeta = useGameStore((s) => s.setMeta);
  const lang = meta.settings.lang;
  const ru = lang === "ru";
  const [flash, setFlash] = useState<string | null>(null);
  const buy = (id: (typeof PERKS)[number]["id"]) => {
    const lv = perkLv(meta.perks, id);
    const def = PERKS.find((p) => p.id === id)!;
    if (lv >= def.max) return;
    const cost = perkCostFor(id, lv);
    if (meta.tokens < cost) return;
    sfx.buy?.();
    setMeta({ ...meta, tokens: meta.tokens - cost, perks: { ...meta.perks, [id]: lv + 1 } });
    setFlash(id + (lv + 1));
  };
  return (
    <Panel wide>
      <Title sub={ru ? "Навсегда — для всех забегов" : "Permanent — for every run"}>{ru ? "Улучшения" : "Upgrades"}</Title>
      <TokenBalance n={meta.tokens} className="rise-in mb-4" />
      <div className="mb-2.5 w-full">
        <KitPicker sfx={sfx} />
      </div>
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
        {PERKS.map((p, i) => {
          const lv = perkLv(meta.perks, p.id);
          const maxed = lv >= p.max;
          const cost = perkCostFor(p.id, lv);
          const afford = !maxed && meta.tokens >= cost;
          return (
            <div
              key={p.id}
              className={cn("glass card-up flex items-center gap-3 rounded-2xl p-3 text-left", flash?.startsWith(p.id) ? "ring-2 ring-accent-2/70" : "")}
              style={{ animationDelay: `${i * 45}ms` }}
            >
              <div className="grid size-12 shrink-0 place-items-center rounded-xl" style={{ background: `radial-gradient(circle at 35% 30%, ${p.color}55, ${p.color}18 70%)`, boxShadow: `inset 0 0 0 1px ${p.color}66` }}>
                <PerkGlyph id={p.id} color={p.color} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[15px] leading-tight text-fg [overflow-wrap:anywhere]">{soft(p.name[lang])}</div>
                <div className="text-xs text-muted">{soft(p.desc[lang])}</div>
                <div className="mt-1.5 flex gap-1">
                  {Array.from({ length: p.max }, (_, k) => (
                    <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: k < lv ? p.color : "rgba(255,255,255,0.12)", boxShadow: k < lv ? `0 0 6px ${p.color}` : undefined }} />
                  ))}
                </div>
              </div>
              <button
                type="button"
                disabled={!afford}
                onClick={() => buy(p.id)}
                className={cn(
                  "flex h-11 min-w-[74px] shrink-0 items-center justify-center gap-1 rounded-xl px-2 font-display text-sm transition-transform active:scale-95",
                  maxed ? "bg-white/5 text-ok" : afford ? "bg-gradient-to-b from-[#ffd27a] to-[#f2681c] text-accent-fg shadow-[0_3px_0_#8a3208]" : "bg-white/5 text-subtle",
                )}
              >
                {maxed ? (
                  "MAX"
                ) : (
                  <>
                    <TokenIcon size={15} />
                    {cost}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-4 max-w-md text-xs text-muted">
        {ru
          ? "Жетоны дают за убийства, пройденные уровни, боссов и победу. Улучшения действуют сразу — даже в сохранённом забеге."
          : "Tokens come from kills, cleared stages, bosses and victory. Upgrades apply at once — even to a saved run."}
      </p>
      <BackButton onClick={onBack} lang={lang} />
    </Panel>
  );
}

function PerkGlyph({ id, color }: { id: string; color: string }) {
  const s = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
      {id === "vit" ? (
        <path d="M12 21 C12 21 3 15 3 8.8 A4.8 4.8 0 0 1 12 6.4 A4.8 4.8 0 0 1 21 8.8 C21 15 12 21 12 21 Z M8 11 H10.5 L11.5 9 L13 13 L14 11 H16" {...s} />
      ) : id === "dmg" ? (
        <path d="M12 2 C12 7 17 8 17 14 A5 5 0 0 1 7 14 C7 11 9 10 9 7 C10.5 8.5 12 8 12 2 Z" {...s} />
      ) : id === "rof" ? (
        <>
          <circle cx="12" cy="13" r="8" {...s} />
          <path d="M12 9 V13 L15 15 M10 2 H14" {...s} />
        </>
      ) : id === "spd" ? (
        <path d="M4 17 H14 L19 10 H9 Z M14 10 L19 5 M3 12 H7 M2 8 H6" {...s} />
      ) : id === "mag" ? (
        <path d="M6 4 V12 A6 6 0 0 0 18 12 V4 M6 4 H10 V12 M14 4 H18 V12" {...s} />
      ) : id === "xp" ? (
        <path d="M12 3 L14.6 9 L21 9.4 L16 13.6 L17.6 20 L12 16.4 L6.4 20 L8 13.6 L3 9.4 L9.4 9 Z" {...s} />
      ) : id === "rev" ? (
        <path d="M12 21 C12 21 3 15 3 8.8 A4.8 4.8 0 0 1 12 6.4 A4.8 4.8 0 0 1 21 8.8 C21 15 12 21 12 21 Z M12 9.5 V15.5 M9 12.5 H15" {...s} />
      ) : (
        <>
          <circle cx="7" cy="12" r="2.2" {...s} />
          <circle cx="13" cy="7" r="2" {...s} />
          <circle cx="13" cy="17" r="2" {...s} />
          <circle cx="19" cy="12" r="1.8" {...s} />
        </>
      )}
    </svg>
  );
}

/* ───────────────────────── Как играть ───────────────────────── */

export function HowToOverlay({ onBack, coarse }: { onBack: () => void; coarse: boolean }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const ru = lang === "ru";
  const rows: { k: string; ru: string; en: string }[] = coarse
    ? [
        { k: "👆", ru: "Веди пальцем по экрану — герой бежит. Стик появляется там, где коснулся. Стреляет герой сам.", en: "Drag anywhere to run. The stick appears where you touch. Shooting is automatic." },
        { k: "👆👆", ru: "Двойное касание — рывок сквозь толпу.", en: "Double-tap to dash through the crowd." },
        { k: "🚀", ru: "Кнопка справа — залп ракет. Перезаряжается сама.", en: "The right button fires a rocket salvo. It recharges by itself." },
        { k: "💥", ru: "Если зомби окружили, герой сам бьёт о землю и раскидывает их.", en: "When zombies surround you, the hero slams the ground by himself and knocks them back." },
        { k: "🔫", ru: "Оружие на земле — подбери: стреляешь им, пока есть патроны.", en: "Pick up guns from the ground: you fire them until the ammo runs out." },
      ]
    : [
        { k: "WASD", ru: "Движение (или стрелки, или геймпад). Стреляет герой сам.", en: "Move (or arrows, or a gamepad). Shooting is automatic." },
        { k: "Space", ru: "Рывок сквозь толпу (или Shift).", en: "Dash through the crowd (or Shift)." },
        { k: "E", ru: "Залп ракет. Перезаряжается сам.", en: "Rocket salvo. It recharges by itself." },
        { k: "💥", ru: "Если зомби окружили, герой сам бьёт о землю и раскидывает их.", en: "When zombies surround you, the hero slams the ground by himself and knocks them back." },
        { k: "Esc", ru: "Пауза (или P).", en: "Pause (or P)." },
      ];
  const tips = ru
    ? [
        "Думай, где стоять, а не куда целиться: стрельба автоматическая.",
        "Смотри на задание вверху экрана: бензин, колесо, мост. Значки у края экрана показывают, куда идти.",
        "Перед ударом босс замахивается, кричит, и вокруг него загорается круг — отбеги, и удар пройдёт мимо.",
        "За убийства растёт уровень героя: он сам прокачивается — гранаты или турель.",
        "Каждые 8 убийств подряд притягивают добычу. Золотой призовой зомби даёт раж.",
        "Погиб — не беда: забег продолжится с начала уровня, оружие сохранится.",
        "С 2-го уровня бывают события: «Кровавая луна», «Орда», «Золотая лихорадка». Победа открывает новую угрозу.",
        "Трать жетоны в «Улучшениях» и заходи каждый день: награда за вход растёт, а задания дают ещё жетоны.",
      ]
    : [
        "Think about where to stand, not where to aim: shooting is automatic.",
        "Watch the objective at the top: fuel, tire, bridge. Icons at the screen edge show where to go.",
        "Before a hit the boss winds up, shouts, and a circle lights up around him — step away and it misses.",
        "Kills raise the hero's level: he upgrades by himself — grenades or the turret.",
        "Every 8 kills in a row pull in the loot. The golden prize zombie sends you into a frenzy.",
        "Died? The run resumes from the stage start with your weapons intact.",
        "From stage 2, events like Blood Moon, The Horde or Gold Rush appear. A win unlocks a new threat.",
        "Spend tokens on Upgrades and come back daily: the login reward grows, and tasks pay out more tokens.",
      ];
  return (
    <Panel dim>
      <Title>{ru ? "Как играть" : "How to play"}</Title>
      <div className="w-full space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="glass card-up flex items-center gap-3 rounded-xl p-2.5 text-left" style={{ animationDelay: `${i * 40}ms` }}>
            <span className="grid h-10 min-w-[58px] place-items-center rounded-lg border border-fg/25 bg-black/40 px-2 font-display text-sm text-accent-2 shadow-[0_3px_0_rgba(255,255,255,0.1)]">{r.k}</span>
            <span className="text-sm text-fg">{ru ? r.ru : r.en}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 w-full rounded-2xl border border-accent/25 bg-accent/5 p-3 text-left">
        <div className="mb-1.5 flex items-center gap-1.5 font-cond text-xs uppercase tracking-[0.2em] text-accent">
          <Sparkles className="size-3.5" />
          {ru ? "Советы" : "Tips"}
        </div>
        <ul className="space-y-1.5 text-[13px] leading-snug text-fg/85">
          {tips.map((tip, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-[7px] size-1 shrink-0 rounded-full bg-accent" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
      <BackButton onClick={onBack} lang={lang} />
    </Panel>
  );
}

/* ───────────────────────── Настройки ───────────────────────── */

/** Журнал находок: всё, что подобрано за все забеги; не найденное — «???» и номер уровня. */
const ITEM_CELLS = [[0, 97], [99, 95], [196, 98], [296, 70], [368, 110], [480, 103], [585, 110], [697, 98]] as const;
const ITEMS_SRC = asset("sprites/story/story-items.webp");
function JournalPanel({ lang, found, onBack }: { lang: Lang; found: string[]; onBack: () => void }) {
  const k = 36 / 110;
  return (
    <Panel dim>
      <Title>{lang === "ru" ? "Журнал находок" : "Found items"}</Title>
      <div className="glass max-h-[62vh] w-full space-y-2 overflow-y-auto rounded-2xl p-3 text-left">
        {FINDS.map((f) => {
          const has = found.includes(f.id);
          const cell = ITEM_CELLS[f.icon]!;
          return (
            <div key={f.id} className={cn("flex items-center gap-3 rounded-xl p-2", has ? "bg-white/5" : "opacity-50")}>
              <div
                className={cn("h-9 shrink-0", has ? "" : "grayscale brightness-50")}
                style={{ width: cell[1] * k, backgroundImage: `url(${ITEMS_SRC})`, backgroundSize: `${797 * k}px ${110 * k}px`, backgroundPosition: `-${cell[0] * k}px 0` }}
              />
              <p className="text-xs leading-snug text-fg/90">{has ? (lang === "ru" ? f.ru : f.en) : `??? · ${lang === "ru" ? "уровень" : "stage"} ${f.stage}`}</p>
            </div>
          );
        })}
      </div>
      <BackButton onClick={onBack} lang={lang} />
    </Panel>
  );
}

/** Постоянный пустой список: новый [] в селекторе каждый раз давал бесконечный перерендер. */
const NO_FINDS: string[] = [];

export function SettingsOverlay({ onBack, onHowTo, onStory }: { onBack: () => void; onHowTo?: () => void; onStory?: () => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const settings = useGameStore((s) => s.meta.settings);
  const patch = useGameStore((s) => s.patchSettings);
  const found = useGameStore((s) => s.meta.finds) ?? NO_FINDS;
  const [journal, setJournal] = useState(false);
  if (journal) return <JournalPanel lang={lang} found={found} onBack={() => setJournal(false)} />;
  return (
    <Panel dim>
      <Title>{t("settings", lang)}</Title>
      <div className="glass w-full space-y-5 rounded-2xl p-4 text-left">
        <Slider label={t("master", lang)} value={settings.master} onChange={(v) => patch({ master: v })} />
        <Slider label={t("music", lang)} value={settings.music} onChange={(v) => patch({ music: v })} />
        <Slider label={t("sfx", lang)} value={settings.sfx} onChange={(v) => patch({ sfx: v })} />
        <Slider label={t("shake", lang)} value={settings.shake} onChange={(v) => patch({ shake: v })} />
        <Toggle label={t("motion", lang)} on={settings.reducedMotion} onChange={(v) => patch({ reducedMotion: v })} />
        <Toggle label={t("fps", lang)} on={!!settings.fps} onChange={(v) => patch({ fps: v })} />
        <div className="flex items-center justify-between">
          <span className="font-cond text-sm uppercase tracking-wider text-fg">{t("lang", lang)}</span>
          <select
            data-notr=""
            aria-label="Language"
            value={settings.loc ?? settings.lang}
            onChange={(e) => patch({ lang: baseLang(e.target.value), loc: e.target.value })}
            className="h-9 max-w-[52%] rounded-xl border border-white/10 bg-black/40 px-3 font-cond text-sm font-bold tracking-wider text-fg outline-none"
          >
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#1a1612] text-fg">
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button type="button" className="btn-ghost mt-3 !h-11 w-full !text-xs" onClick={() => setJournal(true)}>
        <BookOpen className="size-4" />
        {lang === "ru" ? "Журнал находок" : "Found items"} · {found.length}/{FINDS.length}
      </button>
      {/* «Как играть» и «История» переехали сюда из главного меню. */}
      {onHowTo || onStory ? (
        <div className="mt-3 grid w-full grid-cols-2 gap-2">
          {onHowTo ? (
            <button type="button" className="btn-ghost !h-11 w-full !text-xs" onClick={onHowTo}>
              <BookOpen className="size-4" />
              {lang === "ru" ? "Как играть" : "How to play"}
            </button>
          ) : null}
          {onStory ? (
            <button type="button" className="btn-ghost !h-11 w-full !text-xs" onClick={onStory}>
              <Film className="size-4" />
              {lang === "ru" ? "История" : "Story"}
            </button>
          ) : null}
        </div>
      ) : null}
      <BackButton onClick={onBack} lang={lang} />
    </Panel>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-2 flex justify-between">
        <span className="font-cond text-sm uppercase tracking-wider text-fg">{label}</span>
        <span className="font-mono text-sm tabular-nums text-accent-2">{Math.round(value * 100)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-game"
        style={{ ["--v" as string]: `${value * 100}%` }}
      />
    </label>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex w-full items-center justify-between">
      <span className="font-cond text-sm uppercase tracking-wider text-fg">{label}</span>
      <span className={cn("relative h-7 w-12 rounded-full transition-colors", on ? "bg-accent" : "bg-white/12")}>
        <span className={cn("absolute top-1 size-5 rounded-full bg-white shadow transition-[left] duration-200", on ? "left-6" : "left-1")} />
      </span>
    </button>
  );
}

/* ───────────────────────── Пауза ───────────────────────── */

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
  const hud = useGameStore((s) => s.hud);
  const got = useGameStore((s) => s.meta.achievements.length);
  const ru = lang === "ru";
  return (
    <Panel dim>
      <Title sub={`${ru ? "Уровень" : "Stage"} ${hud.stage}/${SHOWN_STAGES} · ${hud.stageName}`}>{t("pause", lang)}</Title>
      {modDef(hud.mod) ? (
        <div className="glass -mt-2 mb-4 flex items-center gap-2.5 rounded-xl px-3 py-2 text-left">
          <span className="text-xl">{modDef(hud.mod)!.icon}</span>
          <div>
            <div className="font-display text-sm" style={{ color: modDef(hud.mod)!.color }}>
              {modDef(hud.mod)!.name[lang]}
            </div>
            <div className="text-xs text-muted">{modDef(hud.mod)!.desc[lang]}</div>
          </div>
        </div>
      ) : null}
      <div className="mb-5 grid w-full max-w-xs grid-cols-3 gap-2">
        <MiniStat label={t("score", lang)} value={hud.score.toLocaleString()} />
        <MiniStat label={t("kills", lang)} value={String(hud.kills)} />
        <MiniStat label={t("level", lang)} value={String(hud.level)} />
      </div>
      {hud.weapons.length ? (
        <div className="mb-5 flex flex-wrap justify-center gap-1.5">
          {hud.weapons.map((w) => (
            <div key={w.id} className="glass flex items-center gap-1.5 rounded-lg py-1 pl-1.5 pr-2">
              <UpgradeGlyph id={w.id} size={18} className="text-accent-2" />
              <span className="font-cond text-xs text-fg">{WEAPON_COPY[w.id]?.name[lang]}</span>
              <span className="font-mono text-[10px] text-accent">{w.level}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="flex w-full max-w-xs flex-col gap-2.5">
        <button type="button" className="btn-game w-full" onClick={onResume}>
          <Play className="size-5 fill-current" />
          {t("resume", lang)}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onSettings}>
            <Cog className="size-4" />
            {ru ? "Опции" : "Options"}
          </button>
          <button type="button" className="btn-ghost" onClick={onAchieve}>
            <Trophy className="size-4" />
            {got}/{ACHIEVEMENTS.length}
          </button>
        </div>
        {onFullscreen ? (
          <button type="button" className="btn-ghost" onClick={onFullscreen}>
            {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            {fullscreen ? t("exitFull", lang) : ru ? "На весь экран" : "Full screen"}
          </button>
        ) : null}
        <button type="button" className="btn-ghost" onClick={onMenu}>
          <Home className="size-4" />
          {ru ? "В главное меню" : "Main menu"}
        </button>
      </div>
      <p className="mt-3 text-xs text-subtle">{ru ? "Прогресс сохраняется на начале каждого уровня." : "Progress is saved at the start of every stage."}</p>
    </Panel>
  );
}

/* ───────────────────────── Достижения ───────────────────────── */

export function AchievementsOverlay({ onBack }: { onBack: () => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const have = useGameStore((s) => s.meta.achievements);
  const pct = Math.round((have.length / ACHIEVEMENTS.length) * 100);
  const [tab, setTab] = useState<"ach" | "rec">("ach");
  const ru = lang === "ru";
  return (
    <Panel dim wide>
      <Title sub={tab === "ach" ? `${have.length}/${ACHIEVEMENTS.length} · ${pct}%` : ru ? "Лучшие результаты" : "Personal bests"}>{tab === "ach" ? t("achievements", lang) : ru ? "Рекорды" : "Records"}</Title>
      <div className="mb-4 flex rounded-xl bg-black/40 p-1">
        {(["ach", "rec"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={cn("h-9 rounded-lg px-5 font-cond text-xs font-bold uppercase tracking-wider transition-colors", tab === k ? "bg-accent text-accent-fg" : "text-muted")}
          >
            {k === "ach" ? (ru ? "Награды" : "Awards") : ru ? "Рекорды" : "Records"}
          </button>
        ))}
      </div>
      {tab === "rec" ? (
        <>
          <RecordsPanel />
          <BackButton onClick={onBack} lang={lang} />
        </>
      ) : null}
      <div className={cn("bar-track mb-4 h-2 w-full max-w-sm rounded-full", tab === "rec" ? "hidden" : "")}>
        <div className="bar-fill rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#ff8a2a,#ffd25a)" }} />
      </div>
      <div className={cn("grid w-full grid-cols-1 gap-2 sm:grid-cols-2", tab === "rec" ? "hidden" : "")}>
        {ACHIEVEMENTS.map((a, i) => {
          const on = have.includes(a.id);
          return (
            <div
              key={a.id}
              className={cn("card-up flex items-center gap-3 rounded-2xl border p-2.5 text-left", on ? "glass border-accent-2/35" : "border-white/5 bg-black/30")}
              style={{ animationDelay: `${i * 25}ms` }}
            >
              <div
                className={cn("grid size-11 shrink-0 place-items-center rounded-xl", on ? "text-accent-fg" : "text-subtle")}
                style={{ background: on ? "linear-gradient(180deg,#ffe08a,#ff9a3c)" : "rgba(255,255,255,0.05)", boxShadow: on ? "0 0 16px rgba(255,170,60,0.35)" : undefined }}
              >
                {on ? <AchGlyph icon={a.icon} /> : <Lock className="size-4" />}
              </div>
              <div className="min-w-0">
                <p className={cn("font-display text-[15px] leading-tight [overflow-wrap:anywhere]", on ? "text-fg" : "text-muted")}>{soft(a.name[lang])}</p>
                <p className="text-xs text-muted">{soft(a.hint[lang])}</p>
              </div>
            </div>
          );
        })}
      </div>
      {tab === "ach" ? <BackButton onClick={onBack} lang={lang} /> : null}
    </Panel>
  );
}

export function AchievementToast() {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const toast = useGameStore((s) => s.toast);
  const screen = useGameStore((s) => s.screen);
  const cardsOpen = screen === "levelup";
  const inFight = screen === "playing";
  const daily = useGameStore((s) => s.meta.daily);
  const taskKind = toast?.startsWith("task:") ? (toast.slice(5) as TaskKind) : null;
  const task = taskKind ? daily?.tasks.find((x) => x.kind === taskKind) : null;
  const item = task
    ? { id: toast!, icon: "flag" as const, name: { ru: taskText(task, "ru"), en: taskText(task, "en") }, task: true }
    : ACHIEVEMENTS.find((a) => a.id === toast);
  if (!item) return null;
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 z-40 flex justify-center px-4",
        // Во время выбора карты низ занят карточками — уведомление поднимается под верхнюю панель.
        // В меню, на паузе и в итогах — сверху, чтобы не закрывать кнопки.
        cardsOpen
          ? "top-[max(0.5rem,env(safe-area-inset-top))] sm:inset-x-auto sm:right-4 sm:justify-end"
          : inFight
            ? "bottom-[max(7.5rem,calc(env(safe-area-inset-bottom)+7rem))] sm:inset-x-auto sm:right-4 sm:bottom-[max(6rem,calc(env(safe-area-inset-bottom)+5.5rem))] sm:justify-end"
            : "top-[max(0.5rem,env(safe-area-inset-top))] sm:inset-x-auto sm:right-4 sm:justify-end",
      )}
    >
      <div key={item.id} className="pop-in glass flex items-center gap-3 rounded-2xl border-accent-2/40 py-2 pl-2 pr-5">
        <div className="grid size-10 place-items-center rounded-xl text-accent-fg" style={{ background: "linear-gradient(180deg,#ffe08a,#ff9a3c)" }}>
          <AchGlyph icon={item.icon} size={20} />
        </div>
        <div className="text-left">
          <div className="font-cond text-[10px] uppercase tracking-[0.2em] text-accent-2">
            {"task" in item ? (lang === "ru" ? "Задание выполнено" : "Task complete") : lang === "ru" ? "Достижение" : "Achievement"}
          </div>
          <div className="font-display text-sm text-fg">{item.name[lang]}</div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Выбор карты ───────────────────────── */

const RARITY: Record<DraftCard["rarity"], { c: string; glow: string; bg: string }> = {
  common: { c: "#d8cfc2", glow: "rgba(255,255,255,0.12)", bg: "linear-gradient(180deg,rgba(46,42,50,0.96),rgba(20,18,24,0.96))" },
  rare: { c: "#5cc8ff", glow: "rgba(92,200,255,0.35)", bg: "linear-gradient(180deg,rgba(22,48,72,0.96),rgba(14,20,32,0.96))" },
  epic: { c: "#d08cff", glow: "rgba(192,132,252,0.45)", bg: "linear-gradient(180deg,rgba(56,26,78,0.96),rgba(22,14,32,0.96))" },
};

const NEW_WEAPON = { c: "#ffb347", glow: "rgba(255,150,50,0.45)", bg: "linear-gradient(180deg,rgba(84,44,14,0.96),rgba(30,16,8,0.96))" };

export function LevelUpOverlay({ onPick }: { onPick: (i: number) => void }) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const cards = useGameStore((s) => s.cards);
  const level = useGameStore((s) => s.hud.level);
  const ru = lang === "ru";
  // Защита от случайного нажатия сразу после появления карт.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    setArmed(false);
    const id = window.setTimeout(() => setArmed(true), 320);
    return () => window.clearTimeout(id);
  }, [cards]);
  return (
    // Окно выбора — посередине экрана; карты — широкие строки, чтобы названия помещались целиком.
    <div className="fade-in absolute inset-0 z-20 flex items-center justify-center bg-[rgba(8,6,10,0.45)] px-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="flex max-h-full w-full max-w-lg flex-col items-center overflow-y-auto scroll-thin">
        <div className="pop-in mb-3 text-center short:mb-1.5">
          <div className="title-fire font-display text-3xl uppercase sm:text-4xl short:text-2xl">{ru ? `Уровень ${level}!` : `Level ${level}!`}</div>
          <div className="font-cond text-xs uppercase tracking-[0.24em] text-fg/80 text-stroke">{t("pick", lang)}</div>
        </div>
        <div className="flex w-full flex-col gap-2.5 short:gap-1.5">
          {cards.map((c, i) => (
            <UpgradeCard key={c.key} card={c} lang={lang} index={i} onPick={() => armed && onPick(i)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function UpgradeCard({ card, lang, index, onPick }: { card: DraftCard; lang: Lang; index: number; onPick: () => void }) {
  const copy = card.passiveId && CARD[card.passiveId] ? CARD[card.passiveId] : card.weaponId ? WEAPON_COPY[card.weaponId] : card.passiveId ? PASSIVE_COPY[card.passiveId] : null;
  const isWeapon = card.kind === "weapon";
  const isNew = isWeapon && (card.level ?? 1) <= 1;
  const r = isNew ? NEW_WEAPON : RARITY[card.rarity];
  return (
    <button
      type="button"
      onClick={onPick}
      className="card-up group relative flex w-full items-center gap-3 overflow-hidden rounded-[18px] p-3 text-left transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:gap-4 sm:p-3.5 short:py-2"
      style={{ animationDelay: `${index * 70}ms`, background: r.bg, boxShadow: `0 0 0 1.5px ${r.c}88, 0 12px 30px -10px ${r.glow}, inset 0 1px 0 rgba(255,255,255,0.1)` }}
    >
      <span className="pointer-events-none absolute -left-8 -top-8 size-28 rounded-full opacity-50 blur-2xl transition-opacity group-hover:opacity-90" style={{ background: r.glow }} />
      <div className="relative grid size-14 shrink-0 place-items-center rounded-xl short:size-11" style={{ color: r.c, background: `radial-gradient(circle at 40% 30%, ${r.c}40, transparent 70%)`, boxShadow: `inset 0 0 0 1px ${r.c}55` }}>
        <UpgradeGlyph id={card.weaponId ?? card.passiveId ?? ""} size={32} className="" />
      </div>
      <div className="relative min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-cond text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: r.c }}>
            {isNew ? (lang === "ru" ? "Новое" : "New") : t(card.rarity, lang)}
          </span>
          {card.weaponId === "mg" || card.weaponId === "gl" ? (
            <span className="font-mono text-[11px] text-accent-2">
              {lang === "ru" ? "Ур." : "Lv"} {card.level} · {clipSize(card.weaponId, card.level ?? 1)}
            </span>
          ) : card.level ? (
            <div className="flex w-16 gap-0.5">
              {Array.from({ length: 5 }, (_, k) => (
                <span key={k} className="h-1 flex-1 rounded-full" style={{ background: k < (card.level ?? 0) ? r.c : "rgba(255,255,255,0.12)" }} />
              ))}
            </div>
          ) : null}
        </div>
        <h3 className="mt-0.5 font-display text-base leading-tight text-fg sm:text-lg">
          {copy?.name[lang] ?? (card.passiveId ? cardLabel(card.passiveId, lang) : card.key)}
        </h3>
        <p className="mt-0.5 text-xs leading-snug text-muted short:line-clamp-1 sm:text-[13px]">{copy?.desc[lang]}</p>
      </div>
      <span className="relative hidden size-7 shrink-0 place-items-center rounded-lg bg-black/40 font-mono text-xs text-muted sm:grid">{index + 1}</span>
    </button>
  );
}

/* ───────────────────────── Итоги ───────────────────────── */

function useCount(target: number, ms = 900, delay = 0) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now() + delay;
    const step = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));
      setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, delay]);
  return v;
}

type OverProps = { onRetry: () => void; onMenu: () => void; onPerks: () => void };

/** После победы сначала финальная сцена, потом итоги (счёт считается уже на итогах). */
export function GameOverOverlay(props: OverProps) {
  const ru = useGameStore((s) => s.meta.settings.lang) === "ru";
  const run = useGameStore((s) => s.run);
  const [story, setStory] = useState(true);
  if (run?.cleared && story) {
    return <Epilogue ru={ru} kills={run.kills} bosses={run.bosses} mins={Math.max(1, Math.round(run.time / 60))} onDone={() => setStory(false)} />;
  }
  return <Results {...props} />;
}

function Results({ onRetry, onMenu, onPerks }: OverProps) {
  const lang = useGameStore((s) => s.meta.settings.lang);
  const run = useGameStore((s) => s.run);
  const tokens = useGameStore((s) => s.meta.tokens);
  const ru = lang === "ru";
  const score = useCount(run?.score ?? 0, 1100, 250);
  const earned = useCount(run?.tokens ?? 0, 900, 700);
  if (!run) return null;
  const mins = Math.floor(run.time / 60);
  const secs = String(Math.floor(run.time % 60)).padStart(2, "0");
  const rank = runRank(run.wave, run.cleared, run.score);
  const rankColor = rank.startsWith("S") ? "#ffd25a" : rank === "A" ? "#ff9a3c" : rank === "B" ? "#5cc8ff" : rank === "C" ? "#7ee081" : "#b4aa9c";
  return (
    <Panel>
      <div className="rise-in flex flex-col items-center">
        <div className={cn("font-cond text-xs uppercase tracking-[0.4em]", run.cleared ? "text-ok" : "text-danger")}>
          {run.cleared ? (ru ? "Бункер достигнут" : "Bunker reached") : `${ru ? "Уровень" : "Stage"} ${run.wave} · ${stageDef(run.wave).name[lang]}`}
        </div>
        <h2 className={cn("mt-1 font-display text-5xl uppercase sm:text-6xl short:text-4xl", run.cleared ? "title-fire" : "text-danger")} style={run.cleared ? undefined : { textShadow: "0 4px 0 #3a0508, 0 0 30px rgba(255,60,60,0.35)" }}>
          {run.cleared ? (ru ? "Победа!" : "Victory!") : ru ? "Погиб" : "You died"}
        </h2>
      </div>

      <div className="pop-in relative mt-3 grid size-20 place-items-center sm:mt-4 sm:size-24 short:hidden" style={{ animationDelay: "350ms" }}>
        <div className="spin-slow absolute inset-0 rounded-full" style={{ background: `conic-gradient(from 0deg, transparent, ${rankColor}55, transparent 40%, ${rankColor}55, transparent 80%)` }} />
        <div className="absolute inset-2 rounded-full border-2 bg-black/60" style={{ borderColor: rankColor, boxShadow: `0 0 26px ${rankColor}66` }} />
        <span className="relative font-display text-4xl sm:text-5xl" style={{ color: rankColor }}>
          {rank}
        </span>
      </div>

      <div className="mt-3 font-cond text-xs uppercase tracking-[0.2em] text-muted">{t("score", lang)}</div>
      <div className="font-display text-4xl tabular-nums text-fg">{score.toLocaleString()}</div>
      {(run.threat ?? 0) > 0 ? (
        <div className="mt-1 flex items-center gap-1.5 font-cond text-[11px] uppercase tracking-[0.16em]" style={{ color: threatDef(run.threat ?? 0).color }}>
          <ThreatSkulls t={run.threat ?? 0} size={10} />
          {threatDef(run.threat ?? 0).name[lang]}
        </div>
      ) : null}
      {run.records?.length ? (
        <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
          {run.records.map((k, i) => (
            <span key={k} className="pop-in rounded-full bg-ok/15 px-2.5 py-0.5 font-cond text-[11px] font-bold uppercase tracking-wider text-ok" style={{ animationDelay: `${500 + i * 120}ms` }}>
              {ru ? "Рекорд" : "Best"}:{" "}
              {k === "score" ? (ru ? "счёт" : "score") : k === "stage" ? (ru ? "уровень" : "stage") : k === "combo" ? (ru ? "серия" : "streak") : k === "kills" ? (ru ? "убийства" : "kills") : ru ? "время победы" : "win time"}
            </span>
          ))}
        </div>
      ) : null}
      {run.grades?.length ? (
        <div className="mt-2.5 flex flex-col items-center">
          <div className="font-cond text-[10px] uppercase tracking-[0.2em] text-muted">{ru ? "Оценки за этапы" : "Stage grades"}</div>
          <div className="mt-1 flex flex-wrap justify-center gap-1">
            {run.grades.map((g, i) => (
              <span key={i} className="pop-in grid size-7 place-items-center rounded-lg bg-black/40 font-display text-base leading-none" style={{ color: STAGE_GRADE_COLOR[g] ?? "#fff", animationDelay: `${400 + i * 70}ms` }}>
                {g}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      {run.threatUp ? (
        <div className="pop-in mt-3 w-full rounded-2xl border p-3" style={{ animationDelay: "900ms", borderColor: threatDef((run.threat ?? 0) + 1).color, background: threatDef((run.threat ?? 0) + 1).color + "1f" }}>
          <div className="font-cond text-[10px] uppercase tracking-[0.24em] text-muted">{ru ? "Открыта новая угроза" : "New threat unlocked"}</div>
          <div className="mt-1 flex items-center justify-center gap-2 font-display text-xl" style={{ color: threatDef((run.threat ?? 0) + 1).color }}>
            <ThreatSkulls t={(run.threat ?? 0) + 1} size={13} />
            {threatDef((run.threat ?? 0) + 1).name[lang]}
          </div>
          <div className="mt-1 text-xs text-muted">
            {ru ? `Зомби сильнее — жетонов ×${threatDef((run.threat ?? 0) + 1).tokens}, очков ×${threatDef((run.threat ?? 0) + 1).score}` : `Tougher zombies — ×${threatDef((run.threat ?? 0) + 1).tokens} tokens, ×${threatDef((run.threat ?? 0) + 1).score} score`}
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid w-full grid-cols-3 gap-2">
        <MiniStat label={t("kills", lang)} value={String(run.kills)} />
        <MiniStat label={ru ? "Время" : "Time"} value={`${mins}:${secs}`} />
        <MiniStat label={ru ? "Серия" : "Combo"} value={`×${run.combo}`} />
        <MiniStat label={ru ? "Боссы" : "Bosses"} value={String(run.bosses)} />
        <MiniStat label={t("level", lang)} value={String(run.level)} />
        <MiniStat label={t("dmg", lang)} value={run.damage >= 10000 ? `${Math.round(run.damage / 1000)}k` : String(run.damage)} />
      </div>

      {(run.tokens ?? 0) > 0 ? (
        <div className="pop-in mt-4 flex items-center gap-3 rounded-2xl border border-accent-2/35 bg-accent-2/10 px-4 py-2" style={{ animationDelay: "600ms" }}>
          <TokenIcon size={26} />
          <div className="text-left">
            <div className="font-display text-xl leading-none text-accent-2">+{earned}</div>
            <div className="font-cond text-[10px] uppercase tracking-[0.18em] text-muted">
              {ru ? "жетонов · всего" : "tokens · total"} {tokens}
            </div>
          </div>
        </div>
      ) : null}

      {!run.cleared ? (
        <p className="mt-3 max-w-sm text-[13px] text-muted short:hidden">
          {ru ? "Следующая попытка начнётся с начала этого уровня — оружие и прокачка сохранены." : "The next try starts at the beginning of this stage — weapons and levels are kept."}
        </p>
      ) : null}

      <div className="mt-4 flex w-full max-w-xs flex-col gap-2.5">
        <button type="button" className="btn-game w-full" onClick={onRetry}>
          <RotateCcw className="size-5" />
          {run.cleared ? (ru ? "Играть снова" : "Play again") : ru ? "Ещё раз" : "Try again"}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onPerks}>
            <Wrench className="size-4" />
            {ru ? "Улучшения" : "Upgrades"}
          </button>
          <button type="button" className="btn-ghost" onClick={onMenu}>
            <Home className="size-4" />
            {t("menu", lang)}
          </button>
        </div>
      </div>
    </Panel>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl px-2 py-2 text-center">
      <div className="truncate font-cond text-[10px] uppercase tracking-[0.12em] text-muted sm:tracking-[0.16em]">{label}</div>
      <div className="mt-0.5 font-display text-base tabular-nums text-fg sm:text-lg">{value}</div>
    </div>
  );
}
