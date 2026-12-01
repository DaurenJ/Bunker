// Помощники для ежедневных заданий (отдельно от компонентов — так работает быстрая перезагрузка при разработке).
import { useGameStore } from "@/game/store";
import type { Lang } from "@/game/copy";
import { TASK_TEXT, freshDaily, loginOffer, type DailyTask } from "@/game/runmods";

export function taskText(t: DailyTask, lang: Lang) {
  return TASK_TEXT[t.kind][lang].replace("{n}", String(t.goal));
}

/** Есть ли что забрать сегодня: награда за вход, выполненное задание или сундук. */
export function useDailyBadge() {
  const meta = useGameStore((s) => s.meta);
  const d = freshDaily(meta.daily, meta.threatMax);
  const offer = loginOffer(d);
  const ready = d.tasks.some((t) => t.prog >= t.goal && !t.claimed);
  const chest = !d.chest && d.tasks.length > 0 && d.tasks.every((t) => t.claimed);
  return !!offer || ready || chest;
}
