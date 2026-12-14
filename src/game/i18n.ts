import { asset } from "./asset";

/**
 * Дополнительные языки. Код игры пишет тексты по-русски или по-английски; для остальных языков
 * английский текст переводится на лету по словарю public/lang/<код>.json (строки в том же порядке,
 * что в public/lang/keys.json). Словарь скачивается только у игрока, который выбрал этот язык.
 */
export const LOCALES: { code: string; name: string }[] = [
  { code: "ru", name: "Русский" },
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "pt", name: "Português" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
  { code: "tr", name: "Türkçe" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "uk", name: "Українська" },
  { code: "kk", name: "Қазақша" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "zh", name: "中文" },
];

const EXTRA = new Set(LOCALES.map((l) => l.code).filter((c) => c !== "ru" && c !== "en"));

/** Код языка системы (браузера или YouTube) → язык игры. Нет перевода — английский. */
export function pickLocale(code: string): string {
  const c = (code || "").toLowerCase().split(/[-_]/)[0] ?? "";
  if (c === "ru" || c === "be" || c === "ky" || c === "uz" || c === "tg") return "ru";
  if (c === "in") return "id";
  if (EXTRA.has(c)) return c;
  return "en";
}

/** Шрифт крупных надписей на холсте. В Russo One нет казахских букв — для казахского берём Oswald. */
export function displayFont(px: number): string {
  return cur === "kk" ? `700 ${px}px Oswald, Roboto, sans-serif` : `400 ${px}px "Russo One", Roboto, sans-serif`;
}

/** Базовый язык текстов в коде игры для выбранного языка. */
export function baseLang(code: string): "ru" | "en" {
  return code === "ru" ? "ru" : "en";
}

type Tpl = { re: RegExp; out: string[] };

let cur = "";
let exact: Map<string, string> | null = null;
let upper: Map<string, string> | null = null;
let tpls: Tpl[] = [];
const memo = new Map<string, string>();
let want = "";

/** Текущий дополнительный язык или "" (русский или английский). */
export function activeLocale(): string {
  return exact ? cur : "";
}

function esc(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function build(keys: string[], vals: string[]) {
  const ex = new Map<string, string>();
  const up = new Map<string, string>();
  const tp: Tpl[] = [];
  keys.forEach((k, i) => {
    const v = vals[i];
    if (typeof v !== "string" || !v) return;
    if (k.includes("{#}")) {
      const parts = k.split("{#}");
      // Последняя вставка может быть пустой («Задание: … 3/10» без « с»).
      const body = parts.map(esc).join("(.+?)");
      const re = parts[parts.length - 1] === "" ? body.replace(/\(\.\+\?\)$/, "(.*?)") : body;
      tp.push({ re: new RegExp("^" + re + "$", "i"), out: v.split("{#}") });
    } else {
      ex.set(k, v);
      up.set(k.toUpperCase(), v.toLocaleUpperCase());
    }
  });
  // Длинные шаблоны первыми: «Kill {#} zombies» не должен уступить «{#}/{#}».
  tp.sort((a, b) => b.re.source.length - a.re.source.length);
  return { ex, up, tp };
}

/** Включает язык. Для ru/en словарь не нужен. Возвращает false, если файл не скачался. */
export async function loadLocale(code: string): Promise<boolean> {
  want = code;
  if (!EXTRA.has(code)) {
    cur = code;
    exact = upper = null;
    tpls = [];
    memo.clear();
    notify();
    return true;
  }
  if (cur === code && exact) return true;
  if (code === "kk" && typeof document !== "undefined") void document.fonts?.load?.("700 16px Oswald", "ӘҒҚҢӨҮҺ").catch(() => undefined);
  try {
    const [keys, vals] = await Promise.all([
      fetch(asset("lang/keys.json")).then((r) => r.json() as Promise<string[]>),
      fetch(asset(`lang/${code}.json`)).then((r) => r.json() as Promise<string[]>),
    ]);
    if (want !== code) return false;
    const b = build(keys, vals);
    cur = code;
    exact = b.ex;
    upper = b.up;
    tpls = b.tp;
    memo.clear();
    notify();
    return true;
  } catch {
    return false;
  }
}

function one(s: string, depth: number): string | null {
  const e = exact!.get(s);
  if (e !== undefined) return e;
  const u = upper!.get(s);
  if (u !== undefined) return u;
  if (depth > 2) return null;
  for (const t of tpls) {
    const m = t.re.exec(s);
    if (!m) continue;
    let r = t.out[0] ?? "";
    for (let i = 1; i < t.out.length; i++) {
      const g = m[i] ?? "";
      r += (/[A-Za-z]/.test(g) ? (one(g, depth + 1) ?? g) : g) + t.out[i];
    }
    return r;
  }
  return null;
}

/** Переводит английский текст на выбранный язык. Без словаря возвращает как есть. */
export function tx(s: string): string {
  if (!exact || !s || !/[A-Za-z]/.test(s)) return s;
  const hit = memo.get(s);
  if (hit !== undefined) return hit;
  const lead = /^\s*/.exec(s)![0];
  const tail = /\s*$/.exec(s)![0];
  const core = s.slice(lead.length, s.length - tail.length);
  let r = one(core, 0);
  if (r === null && core.includes(" · ")) r = core.split(" · ").map((p) => one(p, 0) ?? p).join(" · ");
  if (r === null && /[.!?:]$/.test(core)) {
    const base = one(core.slice(0, -1), 0);
    if (base !== null) r = base + core.slice(-1);
  }
  const out = r === null ? s : lead + r + tail;
  if (memo.size > 3000) memo.clear();
  memo.set(s, out);
  return out;
}

/* ---------- Перевод интерфейса прямо в DOM ---------- */

const listeners = new Set<() => void>();
function notify() {
  for (const f of listeners) f();
}

const orig = new Map<Text, string>();
let observer: MutationObserver | null = null;
let rootEl: HTMLElement | null = null;
let self = false;

function fix(node: Text) {
  if (self) return;
  const p = node.parentElement;
  if (!p || p.closest("[data-notr]") || p.tagName === "SCRIPT" || p.tagName === "STYLE") return;
  const v = node.nodeValue ?? "";
  const known = orig.get(node);
  // Текст тот же, что мы поставили, — оригинал прежний; иначе React поменял его сам.
  const src = known !== undefined && v === tx(known) ? known : v;
  orig.set(node, src);
  const out = tx(src);
  if (out !== v) {
    self = true;
    node.nodeValue = out;
    self = false;
  }
}

function walk(el: Node) {
  if (el.nodeType === 3) {
    fix(el as Text);
    return;
  }
  if (el.nodeType !== 1) return;
  const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = it.nextNode(); n; n = it.nextNode()) fix(n as Text);
}

function restore() {
  self = true;
  for (const [n, s] of orig) if (n.isConnected && n.nodeValue !== s) n.nodeValue = s;
  self = false;
  orig.clear();
}

function sync() {
  if (!rootEl) return;
  restore();
  if (!exact) {
    observer?.disconnect();
    observer = null;
    return;
  }
  walk(rootEl);
  if (!observer) {
    observer = new MutationObserver((list) => {
      if (self) return;
      for (const m of list) {
        if (m.type === "characterData") fix(m.target as Text);
        else m.addedNodes.forEach((n) => walk(n));
      }
      if (orig.size > 4000) for (const n of orig.keys()) if (!n.isConnected) orig.delete(n);
    });
    observer.observe(rootEl, { subtree: true, childList: true, characterData: true });
  }
}

/** Подключает перевод интерфейса к корню страницы. Возвращает отключение. */
export function attachDomTranslate(el: HTMLElement): () => void {
  rootEl = el;
  listeners.add(sync);
  sync();
  return () => {
    listeners.delete(sync);
    observer?.disconnect();
    observer = null;
    restore();
    rootEl = null;
  };
}
