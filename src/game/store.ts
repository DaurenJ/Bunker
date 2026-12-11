import { create } from "zustand";
import type { DraftCard, HudSnapshot, Meta, RunStats, Screen, WeaponId } from "./types";
import { DEFAULT_META, loadMeta, saveMeta } from "./save";

const EMPTY_HUD: HudSnapshot = {
  hp: 100,
  maxHp: 100,
  xp: 0,
  xpNext: 10,
  level: 1,
  time: 0,
  kills: 0,
  combo: 0,
  comboT: 0,
  mod: null,
  threat: 0,
  score: 0,
  weapons: [],
  bossName: null,
  wave: 1,
  stage: 1,
  stageName: "",
  rule: "",
  bossNo: 0,
  banner: null,
  phase: "wave",
  rest: 0,
  wavesTotal: 14,
  skillCd: 0,
  abil: [],
  skillMax: 9,
  skillLeft: 0,
  ghost: false,
  bossHp: 0,
  bossMax: 0,
  left: 0,
  pending: false,
  goal: "",
  car: null,
  nudge: false,
  grade: null,
  line: null,
  finale: null,
};

type GameStore = {
  ready: boolean;
  screen: Screen;
  hud: HudSnapshot;
  cards: DraftCard[];
  run: RunStats | null;
  meta: Meta;
  starter: WeaponId;
  hint: boolean;
  achieveOpen: boolean;
  toast: string | null;
  toastQueue: string[];
  /** Всплывающая награда жетонами в HUD. */
  reward: { n: number; at: number } | null;
  pushReward: (n: number) => void;
  setReady: (v: boolean) => void;
  setScreen: (s: Screen) => void;
  setHud: (h: HudSnapshot) => void;
  setCards: (c: DraftCard[]) => void;
  setRun: (r: RunStats | null) => void;
  setMeta: (m: Meta) => void;
  setStarter: (id: WeaponId) => void;
  setHint: (v: boolean) => void;
  setAchieve: (v: boolean) => void;
  pushToasts: (ids: string[]) => void;
  patchSettings: (p: Partial<Meta["settings"]>) => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  ready: false,
  screen: "menu",
  hud: EMPTY_HUD,
  cards: [],
  run: null,
  meta: DEFAULT_META,
  starter: "pulse",
  hint: true,
  achieveOpen: false,
  toast: null,
  toastQueue: [] as string[],
  reward: null,
  pushReward: (n) => {
    const at = Date.now();
    set({ reward: { n, at } });
    window.setTimeout(() => {
      if (get().reward?.at === at) set({ reward: null });
    }, 2600);
  },
  setReady: (ready) => set({ ready }),
  setScreen: (screen) => set({ screen }),
  setHud: (hud) => set({ hud }),
  setCards: (cards) => set({ cards }),
  setRun: (run) => set({ run }),
  setMeta: (meta) => {
    saveMeta(meta);
    set({ meta });
  },
  setStarter: (starter) => set({ starter }),
  setHint: (hint) => set({ hint }),
  setAchieve: (achieveOpen) => set({ achieveOpen }),
  pushToasts: (ids) => {
    const seen = new Set([get().toast, ...get().toastQueue].filter(Boolean));
    const add = ids.filter((id) => id && !seen.has(id));
    const pending = [...get().toastQueue, ...add];
    if (get().toast) {
      if (add.length) set({ toastQueue: pending });
      return;
    }
    const [id, ...rest] = pending;
    if (!id) return;
    set({ toast: id, toastQueue: rest });
    window.setTimeout(() => {
      set({ toast: null });
      if (get().toastQueue.length) get().pushToasts([]);
    }, 2600);
  },
  patchSettings: (p) => {
    const meta = { ...get().meta, settings: { ...get().meta.settings, ...p } };
    saveMeta(meta);
    set({ meta });
  },
}));

export function hydrateStore() {
  const meta = loadMeta();
  useGameStore.setState({
    meta,
    starter: meta.unlocked.includes("pulse") ? "pulse" : meta.unlocked[0] ?? "pulse",
    ready: true,
  });
}
