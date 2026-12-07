// Фоновый поток: просчёт звуков выстрелов, чтобы не занимать кадры игры.
import { renderBoom, renderGun, renderLaunch, renderToss, type GunKind } from "./gunSynth";

type Job = { key: GunKind | "boom" | "launch" | "toss"; sr: number; seed: number };

self.onmessage = (e: MessageEvent<Job>) => {
  const { key, sr, seed } = e.data;
  const [l, r] =
    key === "boom" ? renderBoom(sr, seed) : key === "launch" ? renderLaunch(sr, seed) : key === "toss" ? renderToss(sr, seed) : renderGun(key, sr, seed);
  (self as unknown as Worker).postMessage({ key, l, r }, [l.buffer, r.buffer]);
};
