// Предыстория перед первым уровнем: 4 кадра с медленным наездом камеры и текстом. Нажатие — дальше.
import { useEffect, useState } from "react";
import { asset } from "@/game/asset";

const FRAMES = [1, 2, 3, 4].map((i) => asset(`sprites/story/prologue-${i}.webp`));
const STEP_MS = 5600;

const TEXT = {
  ru: [
    "Город пал за одну ночь. По телевизору — только шум.",
    "Утром я дошёл до блокпоста на окраине. Солдат там уже не было.",
    "Им это больше не понадобится. А мне — пригодится.",
    "Рация ещё работала: «Эвакуация из бункера. Вертолёт ждёт до последнего». Пора идти.",
  ],
  en: [
    "The city fell in one night. Nothing on TV but static.",
    "By morning I reached the checkpoint on the outskirts. The soldiers were gone.",
    "They won't need this anymore. I will.",
    "The radio still worked: “Evacuation from the bunker. The helicopter waits till the end.” Time to go.",
  ],
};

/** Свет за кадром: наезд и сдвиг у каждого кадра свой. */
const PAN = ["50% 40%", "35% 55%", "50% 35%", "65% 45%"];

export function Prologue({ ru, onDone }: { ru: boolean; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const lines = ru ? TEXT.ru : TEXT.en;

  // Картинки заранее, чтобы кадры не появлялись пустыми.
  useEffect(() => {
    for (const src of FRAMES) {
      const im = new Image();
      im.src = src;
    }
  }, []);

  const finish = () => {
    if (out) return;
    setOut(true);
    window.setTimeout(onDone, 650);
  };
  const next = () => (i >= FRAMES.length - 1 ? finish() : setI(i + 1));

  useEffect(() => {
    const id = window.setTimeout(next, i === FRAMES.length - 1 ? STEP_MS + 1200 : STEP_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  return (
    <div
      className="absolute inset-0 z-50 flex select-none flex-col items-center justify-center bg-black px-0 transition-opacity duration-700 sm:px-6"
      style={{ opacity: out ? 0 : 1 }}
      onClick={next}
      role="presentation"
    >
      <style>{`
        @keyframes prologue-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes prologue-zoom { from { transform: scale(1.04) } to { transform: scale(1.16) } }
        @keyframes prologue-text { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
      `}</style>
      <div className="relative aspect-video w-full max-w-5xl overflow-hidden bg-black shadow-[0_0_80px_rgba(0,0,0,0.9)] sm:rounded-xl">
        {FRAMES.map((src, k) =>
          k === i || k === i - 1 ? (
            <img
              key={k}
              src={src}
              alt=""
              draggable={false}
              className="absolute inset-0 size-full object-cover"
              style={{
                transformOrigin: PAN[k],
                zIndex: k === i ? 2 : 1,
                animation: k === i ? `prologue-in 0.9s ease-out both, prologue-zoom ${STEP_MS + 1600}ms linear both` : undefined,
                transform: k === i ? undefined : "scale(1.16)",
              }}
            />
          ) : null,
        )}
        {/* Виньетка по краям кадра */}
        <div className="pointer-events-none absolute inset-0 z-10" style={{ boxShadow: "inset 0 0 90px rgba(0,0,0,0.75)" }} />
      </div>
      <p
        key={`t${i}`}
        className="mt-5 min-h-[4.5rem] max-w-2xl px-6 text-center font-cond text-lg leading-snug tracking-wide text-[#f6e7cf] sm:text-2xl"
        style={{ animation: "prologue-text 0.8s ease-out 0.35s both", textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}
      >
        {lines[i]}
      </p>
      <div className="mt-2 flex gap-1.5">
        {FRAMES.map((_, k) => (
          <span key={k} className="h-1 w-6 rounded-full transition-colors duration-500" style={{ background: k <= i ? "#ff9a3c" : "rgba(255,255,255,0.18)" }} />
        ))}
      </div>
      <button
        type="button"
        className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] rounded-full border border-white/20 bg-black/50 px-4 py-2 font-cond text-xs uppercase tracking-[0.2em] text-white/75"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        {ru ? "Пропустить" : "Skip"}
      </button>
    </div>
  );
}
