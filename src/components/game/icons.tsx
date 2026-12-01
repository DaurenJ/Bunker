// Иконки интерфейса: оружие и улучшения, достижения, жетоны.
import type { AchIcon } from "@/game/achievements";
import { gunIconUrl } from "@/game/render/heroSprite";

export function UpgradeGlyph({ id, size = 30, className = "mt-0.5 shrink-0 text-accent" }: { id: string; size?: number; className?: string }) {
  // Оружие — нарисованные картинки, улучшения — значки.
  const gun = gunIconUrl(id);
  if (gun) {
    return (
      <img
        src={gun}
        alt=""
        aria-hidden
        draggable={false}
        className="shrink-0 object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]"
        style={{ width: size * 1.35, height: size * 1.35 }}
      />
    );
  }
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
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


/** Жетон — валюта постоянных улучшений. */
export function TokenIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <defs>
        <linearGradient id="tok-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.5" stopColor="#ffc247" />
          <stop offset="1" stopColor="#d9771a" />
        </linearGradient>
      </defs>
      <path d="M12 1.8 L21 7 V17 L12 22.2 L3 17 V7 Z" fill="url(#tok-g)" stroke="#5a2a06" strokeWidth="1.4" />
      <path d="M12 5.6 L17.6 8.8 V15.2 L12 18.4 L6.4 15.2 V8.8 Z" fill="none" stroke="#7a3a08" strokeWidth="1.3" opacity="0.7" />
      <path d="M9.4 12.3 L11.3 14.2 L15 10" fill="none" stroke="#5a2a06" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AchGlyph({ icon, size = 22, className = "" }: { icon: AchIcon; size?: number; className?: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      {icon === "skull" ? (
        <>
          <path d="M12 3 C7 3 4 6.4 4 10.6 C4 13.4 5.6 15 7 15.8 V19 H17 V15.8 C18.4 15 20 13.4 20 10.6 C20 6.4 17 3 12 3 Z" {...s} />
          <circle cx="9" cy="11" r="1.8" fill="currentColor" />
          <circle cx="15" cy="11" r="1.8" fill="currentColor" />
          <path d="M10 19 V21 M14 19 V21" {...s} />
        </>
      ) : icon === "crown" ? (
        <path d="M3 8 L7.5 12 L12 5 L16.5 12 L21 8 L19 18 H5 Z M5 21 H19" {...s} />
      ) : icon === "flag" ? (
        <path d="M5 21 V3 M5 4 H17 L15 8 L17 12 H5" {...s} />
      ) : icon === "gun" ? (
        <path d="M2 9 H20 V13 H12 L11 17 H7 L8 13 H2 Z M20 10 H22" {...s} />
      ) : icon === "star" ? (
        <path d="M12 3 L14.6 9 L21 9.4 L16 13.6 L17.6 20 L12 16.4 L6.4 20 L8 13.6 L3 9.4 L9.4 9 Z" {...s} />
      ) : icon === "bolt" ? (
        <path d="M13 2 L5 13 H11 L10 22 L19 10 H13 Z" {...s} />
      ) : icon === "ape" ? (
        <>
          <path d="M4 14 C4 9 7.5 6 12 6 C16.5 6 20 9 20 14 C20 18 16.5 20 12 20 C7.5 20 4 18 4 14 Z" {...s} />
          <path d="M9 12 H9.01 M15 12 H15.01 M9.5 16 C11 17 13 17 14.5 16" {...s} strokeWidth={2.4} />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="8.5" {...s} />
          <circle cx="12" cy="12" r="4" {...s} />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
