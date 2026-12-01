import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AchievementToast,
  AchievementsOverlay,
  GameOverOverlay,
  Hud,
  LevelUpOverlay,
  PauseOverlay,
  SettingsOverlay,
} from "@/components/overlays";
import { PulsarEngine } from "@/game/engine";
import { hydrateStore, useGameStore } from "@/game/store";
import { bootSave } from "@/game/save";
import { t } from "@/game/copy";
import { yt, ytFirstFrame, ytGameReady } from "@/game/yt";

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
      ]);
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
        engine.startRun();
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
      if (document.hidden) engine.flushSave();
      else engine.audio.resume();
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

  const play = () => {
    engineRef.current?.audio.unlock();
    engineRef.current?.startRun();
  };

  const freshRun = () => {
    engineRef.current?.audio.unlock();
    engineRef.current?.startRun(true);
  };

  return (
    <main className="relative h-full w-full overflow-hidden bg-bg touch-none">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 h-full w-full touch-none"
        style={{ touchAction: "none", WebkitTapHighlightColor: "transparent" }}
      />
        {!mounted || !ready ? (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-bg px-8" role="status" aria-live="polite">
            <h1 className="text-center font-display text-4xl font-semibold tracking-tight text-fg">{t("title", lang)}</h1>
            <p className="mt-3 text-sm text-muted">{t("loading", lang)}</p>
            <div
              className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(load * 100)}
            >
              <div className="h-full bg-accent" style={{ width: `${Math.round(load * 100)}%` }} />
            </div>
          </div>
        ) : (
          <>
            {screen === "settings" ? (
              <SettingsOverlay
                onBack={() => {
                  useGameStore.getState().setScreen("paused");
                }}
              />
            ) : null}
            {screen === "playing" || screen === "paused" || screen === "levelup" ? (
              <Hud
                onSkill={() => engineRef.current?.skill()}
                onPause={() => engineRef.current?.pauseToggle()}
                onAchieve={() => {
                  const store = useGameStore.getState();
                  if (store.screen === "playing") engineRef.current?.pauseToggle();
                  store.setAchieve(true);
                }}
                coarse={coarse}
              />
            ) : null}
            {screen === "paused" && achieveOpen ? (
              <AchievementsOverlay onBack={() => useGameStore.getState().setAchieve(false)} />
            ) : null}
            {screen === "paused" && !achieveOpen ? (
              <PauseOverlay
                onResume={() => engineRef.current?.pauseToggle()}
                onMenu={freshRun}
                onSettings={() => useGameStore.getState().setScreen("settings")}
                onAchieve={() => useGameStore.getState().setAchieve(true)}
                fullscreen={fullscreen}
                onFullscreen={yt() ? undefined : toggleFullscreen}
              />
            ) : null}
            {screen === "levelup" ? <LevelUpOverlay onPick={(i) => engineRef.current?.pick(i)} /> : null}
            {screen === "gameover" ? <GameOverOverlay onRetry={play} /> : null}
            <AchievementToast />
          </>
        )}
    </main>
  );
}
