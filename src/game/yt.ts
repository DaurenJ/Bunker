import { pickLocale } from "./i18n";
type Yt = {
  IN_PLAYABLES_ENV?: boolean;
  game?: {
    loadData: () => Promise<string>;
    saveData: (data: string) => Promise<void>;
    firstFrameReady: () => void;
    gameReady: () => void;
  };
  system?: {
    onPause: (cb: () => void) => () => void;
    onResume: (cb: () => void) => () => void;
    isAudioEnabled: () => boolean;
    getLanguage?: () => Promise<string>;
    onAudioEnabledChange: (cb: (on: boolean) => void) => () => void;
  };
  engagement?: {
    sendScore: (score: { value: number }) => Promise<void>;
  };
};

/**
 * Библиотека YouTube грузится и вне YouTube (itch.io, свой сайт). Внутри чужого окошка она может
 * считать, что игра на YouTube, а ответа от YouTube не будет никогда. Если он не пришёл вовремя —
 * дальше работаем как обычный сайт.
 */
let offline = false;
export function ytGiveUp(): void {
  offline = true;
}

/** Ждёт ответ не дольше ms; не дождались — ошибка. */
export function ytWait<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("youtube timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

export function yt(): Yt | null {
  if (offline) return null;
  const y = (globalThis as { ytgame?: Yt }).ytgame;
  if (!y?.IN_PLAYABLES_ENV) return null;
  return y;
}

export function ytCloud() {
  const game = yt()?.game;
  if (!game?.loadData || !game.saveData) return null;
  return game;
}

let frameSent = false;
let readySent = false;

export function ytFirstFrame(): void {
  const game = yt()?.game;
  if (!game?.firstFrameReady || frameSent) return;
  frameSent = true;
  try {
    game.firstFrameReady();
  } catch {
    frameSent = false;
  }
}

export function ytGameReady(): void {
  const game = yt()?.game;
  if (!game?.gameReady || readySent) return;
  if (!frameSent) ytFirstFrame();
  readySent = true;
  try {
    game.gameReady();
  } catch {
    readySent = false;
  }
}

export function ytSendScore(value: number): void {
  const send = yt()?.engagement?.sendScore;
  const n = Math.max(0, Math.floor(value));
  if (!send || !Number.isFinite(n)) return;
  void send({ value: n }).catch(() => {});
}

/** Язык интерфейса для нового игрока: из YouTube, иначе из системы. Нет перевода — английский. */
export async function ytLanguage(): Promise<string> {
  let code = "";
  try {
    const ask = yt()?.system?.getLanguage?.();
    code = ask ? await ytWait(ask, 2500) : "";
  } catch {
    code = "";
  }
  if (!code && typeof navigator !== "undefined") code = navigator.language ?? "";
  return pickLocale(code);
}
