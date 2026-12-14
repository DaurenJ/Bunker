import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AchievementToast,
  AchievementsOverlay,
  GameOverOverlay,
  HowToOverlay,
  Hud,
  LevelUpOverlay,
  MainMenu,
  PauseOverlay,
  PerksOverlay,
  SettingsOverlay,
} from "@/components/overlays";
import type { Screen } from "@/game/types";
import { DailyOverlay } from "@/components/game/meta";
import { PulsarEngine } from "@/game/engine";
import { hydrateStore, useGameStore } from "@/game/store";
import { bootSave, clearRun, flushCloud, loadRun } from "@/game/save";
import { t } from "@/game/copy";
import { FpsMeter } from "@/components/game/fps-meter";
import { Prologue } from "@/components/prologue";
import { yt, ytFirstFrame, ytGameReady } from "@/game/yt";
import { attachDomTranslate, loadLocale, pickLocale } from "@/game/i18n";

// Переводчик браузера заменяет текст на свои узлы <font>. React потом пытается убрать или
// вставить узел рядом с уже заменённым и падает. Здесь такие случаи просто пропускаются.
if (typeof Node === "function" && !(Node.prototype as { __trSafe?: boolean }).__trSafe) {
  const proto = Node.prototype as Node & { __trSafe?: boolean };
  proto.__trSafe = true;
  const removeChild = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  const insertBefore = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return insertBefore.call(this, node, null) as T;
    return insertBefore.call(this, node, ref) as T;
  };
}

export function GameApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<PulsarEngine | null>(null);
  const [mounted, setMounted] = useState(false);
  const [load, setLoad] = useState(0);
  const [coarse, setCoarse] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const lang = useGameStore((s) => s.meta.settings.lang);
  const screen = useGameStore((s) => s.screen);
  const achieveOpen = useGameStore((s) => s.achieveOpen);
  const ready = useGameStore((s) => s.ready);
  const settings = useGameStore((s) => s.meta.settings);

  useEffect(() => {
    let dead = false;
    let shown = 0;
    let bootDone = false;
    let bar = 0;
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const tick = () => {
      if (dead) return;
      const dest = bootDone ? 1 : Math.min(0.88, shown + 0.012);
      shown += (dest - shown) * 0.12 + 0.004;
      if (shown > dest) shown = dest;
      if (bootDone && shown > 0.98) shown = 1;
      setLoad(shown);
      if (bootDone && shown >= 1) {
        setMounted(true);
        return;
      }
      bar = requestAnimationFrame(tick);
    };
    bar = requestAnimationFrame(tick);
    ytFirstFrame();
    void (async () => {
      await frame();
      if (dead) return;
      const fonts = Promise.all([
        document.fonts.load("400 16px Roboto"),
        document.fonts.load("700 16px Roboto"),
        document.fonts.load('400 16px "Russo One"'),
        document.fonts.load("500 16px Oswald"),
      ]).catch(() => undefined);
      await bootSave();
      await fonts;
      if (dead) return;
      hydrateStore();
      setCoarse(window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 900);
      const canvas = canvasRef.current;
      if (canvas && !engineRef.current) {
        const engine = new PulsarEngine(canvas);
        engineRef.current = engine;
        engine.applySettings();
        const y = yt();
        if (y?.system) {
          engine.audio.setYoutubeAudio(y.system.isAudioEnabled());
          y.system.onPause(() => engine.setYtHold(true));
          y.system.onResume(() => engine.setYtHold(false));
          y.system.onAudioEnabledChange((on) => engineRef.current?.audio.setYoutubeAudio(on));
        }
        engine.start();
        engine.backToMenu();
      }
      bootDone = true;
    })();
    const sync = () => setFullscreen(document.fullscreenElement != null);
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    const fit = () => {
      const vv = window.visualViewport;
      const h = Math.round(vv?.height ?? window.innerHeight);
      const w = Math.round(vv?.width ?? window.innerWidth);
      const root = document.documentElement;
      const prevH = Number(root.dataset.appH ?? 0);
      const prevW = Number(root.dataset.appW ?? 0);
      if (prevH && Math.abs(h - prevH) < 24 && Math.abs(w - prevW) < 24) return;
      root.dataset.appH = String(h);
      root.dataset.appW = String(w);
      root.style.setProperty("--app-h", `${h}px`);
      root.style.setProperty("--app-w", `${w}px`);
      root.style.setProperty("--app-top", "0px");
      root.style.setProperty("--app-left", "0px");
    };
    fit();
    window.visualViewport?.addEventListener("resize", fit);
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", fit);
    const vis = () => {
      const engine = engineRef.current;
      if (!engine || yt()) return;
      if (document.hidden) {
        engine.flushSave();
        flushCloud();
        // Свернули вкладку посреди боя — ставим паузу, чтобы не погибнуть вслепую.
        if (useGameStore.getState().screen === "playing") engine.pauseToggle();
      } else engine.audio.resume();
    };
    document.addEventListener("visibilitychange", vis);
    if ("serviceWorker" in navigator && !yt() && !import.meta.env.VITE_PLAYABLES) {
      if (import.meta.env.DEV) {
        navigator.serviceWorker.getRegistrations().then(async (regs) => {
          if (!regs.length) return;
          await Promise.all(regs.map((r) => r.unregister()));
          if (navigator.serviceWorker.controller) window.location.reload();
        });
      } else {
        navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
      }
    }
    return () => {
      dead = true;
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
      window.visualViewport?.removeEventListener("resize", fit);
      window.removeEventListener("resize", fit);
      window.removeEventListener("orientationchange", fit);
      document.removeEventListener("visibilitychange", vis);
      engineRef.current?.destroy();
      engineRef.current = null;
      cancelAnimationFrame(bar);
    };
  }, []);

  useLayoutEffect(() => {
    if (!mounted || !ready) return;
    ytGameReady();
  }, [mounted, ready]);

  const toggleFullscreen = () => {
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
    const doc = document as Document & { webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element | null };
    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      if (document.exitFullscreen) void document.exitFullscreen();
      else doc.webkitExitFullscreen?.();
      return;
    }
    if (el.requestFullscreen) void el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    else el.webkitRequestFullscreen?.();
  };

  useEffect(() => {
    engineRef.current?.applySettings();
  }, [settings.master, settings.music, settings.sfx]);

  const [back, setBack] = useState<Screen>("menu");
  const [saveStage, setSaveStage] = useState<number | null>(null);
  const [saveThreat, setSaveThreat] = useState(0);
  useEffect(() => {
    if (screen !== "menu" || !ready) return;
    const run = loadRun();
    setSaveStage(run?.stageN ?? null);
    setSaveThreat(run?.threat ?? 0);
  }, [screen, ready]);
  // Награда за вход больше не выскакивает сама: её забирают кнопкой «Задания» в меню (там горит точка).

  const sfx = {
    click: () => {
      const a = engineRef.current?.audio;
      a?.uiClick();
      a?.startMusic();
    },
    buy: () => engineRef.current?.audio.uiBuy(),
  };

  const go = (to: Screen, from?: Screen) => {
    sfx.click();
    if (from) setBack(from);
    useGameStore.getState().setScreen(to);
  };

  // Предыстория перед новым забегом — один раз (потом её можно открыть из меню кнопкой «История»).
  const [story, setStory] = useState<null | (() => void)>(null);
  const storySeen = () => {
    try {
      return localStorage.getItem("bunker.prologue") === "1";
    } catch {
      return true;
    }
  };
  const withStory = (go: () => void, force = false) => {
    if (!force && storySeen()) return go();
    setStory(() => () => {
      try {
        localStorage.setItem("bunker.prologue", "1");
      } catch {
        /* без хранилища — просто покажем ещё раз */
      }
      setStory(null);
      go();
    });
  };

  const play = () => {
    engineRef.current?.audio.unlock();
    const start = () => engineRef.current?.startRun();
    if (loadRun()) start();
    else withStory(start);
  };

  const freshRun = () => {
    engineRef.current?.audio.unlock();
    clearRun();
    withStory(() => engineRef.current?.startRun(true));
  };

  const toMenu = () => {
    sfx.click();
    useGameStore.getState().setAchieve(false);
    engineRef.current?.backToMenu();
  };

  const inRun = screen === "playing" || screen === "paused" || screen === "levelup";
  const showFps = useGameStore((s) => !!s.meta.settings.fps);

  // Старые сохранения без выбора языка: английский заменяем на язык системы, если перевод есть.
  const loc = useGameStore((s) => s.meta.settings.loc ?? (s.meta.settings.lang === "en" && typeof navigator !== "undefined" ? pickLocale(navigator.language) : s.meta.settings.lang));
  // Свой язык игрока: словарь скачивается только у него и переводит интерфейс и надписи в игре.
  useEffect(() => {
    document.documentElement.lang = loc;
    void loadLocale(loc);
  }, [loc]);
  useEffect(() => attachDomTranslate(document.body), []);

  return (
    <main className="relative h-full w-full overflow-hidden bg-bg touch-none" onContextMenu={(e) => e.preventDefault()}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 h-full w-full touch-none"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
      />
      {/* Свет поверх мира (мягкий свет): цвет задаёт движок по месту — тёплый закат, прохладные тени. */}
      <div data-light="" className="pointer-events-none absolute inset-0 z-[1]" style={{ mixBlendMode: "soft-light", transition: "background 0.6s" }} />
      {showFps ? <FpsMeter /> : null}
      {!mounted || !ready ? (
        <Loader lang={lang} load={load} />
      ) : (
        <>
          {inRun ? <Hud onSkill={() => engineRef.current?.skill()} onAbility={(i) => engineRef.current?.ability(i)} onGun={(id) => engineRef.current?.switchGun(id)} onPause={() => engineRef.current?.pauseToggle()} coarse={coarse} /> : null}
          {screen === "menu" && !achieveOpen ? (
            <MainMenu
              saveStage={saveStage}
              saveThreat={saveThreat}
              onDaily={() => go("daily", "menu")}
              onContinue={play}
              onNew={freshRun}
              onPerks={() => go("perks", "menu")}
              onAchieve={() => {
                sfx.click();
                useGameStore.getState().setAchieve(true);
              }}
              onSettings={() => go("settings", "menu")}
              onHowTo={() => go("howto", "menu")}
              onStory={() => withStory(() => {}, true)}
              fullscreen={fullscreen}
              onFullscreen={yt() ? undefined : toggleFullscreen}
              sfx={sfx}
            />
          ) : null}
          {screen === "perks" ? <PerksOverlay sfx={sfx} onBack={() => go(back)} /> : null}
          {screen === "daily" ? <DailyOverlay sfx={sfx} onBack={() => go(back)} /> : null}
          {screen === "howto" ? <HowToOverlay coarse={coarse} onBack={() => go(back)} /> : null}
          {screen === "settings" ? (
            <SettingsOverlay
              onBack={() => go(back)}
              onHowTo={back === "menu" ? () => go("howto", "menu") : undefined}
              onStory={back === "menu" ? () => withStory(() => go("menu"), true) : undefined}
            />
          ) : null}
          {(screen === "paused" || screen === "menu") && achieveOpen ? (
            <AchievementsOverlay
              onBack={() => {
                sfx.click();
                useGameStore.getState().setAchieve(false);
              }}
            />
          ) : null}
          {screen === "paused" && !achieveOpen ? (
            <PauseOverlay
              onResume={() => {
                sfx.click();
                engineRef.current?.pauseToggle();
              }}
              onMenu={toMenu}
              onSettings={() => go("settings", "paused")}
              onAchieve={() => {
                sfx.click();
                useGameStore.getState().setAchieve(true);
              }}
              fullscreen={fullscreen}
              onFullscreen={yt() ? undefined : toggleFullscreen}
            />
          ) : null}
          {screen === "levelup" ? <LevelUpOverlay onPick={(i) => engineRef.current?.pick(i)} /> : null}
          {screen === "gameover" ? <GameOverOverlay onRetry={play} onMenu={toMenu} onPerks={() => go("perks", "gameover")} /> : null}
          <AchievementToast />
          {story ? <Prologue ru={lang === "ru"} onDone={story} /> : null}
        </>
      )}
    </main>
  );
}

function Loader({ lang, load }: { lang: "ru" | "en"; load: number }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-bg px-8" role="status" aria-live="polite">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(255,120,30,0.14), transparent 70%)" }}
      />
      <h1 className="title-fire relative text-center font-display text-4xl uppercase leading-none sm:text-6xl">{t("title", lang)}</h1>
      <p className="relative mt-4 font-cond text-xs uppercase tracking-[0.4em] text-muted">{t("loading", lang)}</p>
      <div
        className="bar-track relative mt-4 h-2 w-56 rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(load * 100)}
      >
        <div className="bar-fill rounded-full" style={{ width: `${Math.round(load * 100)}%`, background: "linear-gradient(90deg,#ff6a1a,#ffc247)" }} />
      </div>
    </div>
  );
}
