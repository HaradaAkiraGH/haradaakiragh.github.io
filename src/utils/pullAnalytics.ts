import type { PullEntry } from './api';
import { matchCharacter, isStandardFiveStar, saveLuckSummaryCache, savePullsCache } from './pullMatch';

export const RARITY_COLORS: Record<number, string> = {
  3: 'text-sky-400',
  4: 'text-purple-400',
  5: 'text-amber-300',
};

/**
 * Number of consecutive visible draws below 4★. Gaps and truncated histories
 * yield a lower bound rather than a made-up starting point.
 */
export function fourStarStreaks(pulls: PullEntry[]) {
  const groups = new Map<string, Map<number, number>>();
  for (const p of pulls) {
    const group = groups.get(p.bannerId) ?? new Map<number, number>();
    group.set(p.pullNumber, Math.max(group.get(p.pullNumber) ?? 0, p.rarity));
    groups.set(p.bannerId, group);
  }
  const result = new Map<string, { count: number; exact: boolean }>();
  for (const [id, group] of groups) {
    const numbers = [...group.keys()].sort((a, b) => b - a);
    let cursor = numbers[0];
    let count = 0;
    while (cursor > 0 && group.get(cursor) !== undefined && group.get(cursor)! < 4) {
      count++; cursor--;
    }
    result.set(id, { count, exact: cursor === 0 || (group.get(cursor) ?? 0) >= 4 });
  }
  return result;
}

interface FiveStarTimelineItem {
  id: number;
  name: string;
  bannerId: string;
  pity: number;
  time: string;
  outcome?: 'WIN' | 'LOSE' | 'GUARANTEED' | 'UNKNOWN';
}

export function analyzePulls(pulls: PullEntry[]) {
  if (pulls.length === 0) return null;

  // Сортируем по возрастанию номера крутки внутри каждого баннера
  const byBanner = new Map<string, PullEntry[]>();
  for (const p of pulls) {
    const list = byBanner.get(p.bannerId) ?? [];
    list.push(p);
    byBanner.set(p.bannerId, list);
  }

  const timeline: FiveStarTimelineItem[] = [];
  let guaranteedNext: boolean | null = false;
  let fiftyFiftyWins = 0;
  let fiftyFiftyTotal = 0;

  for (const [bId, bPulls] of byBanner.entries()) {
    const asc = [...bPulls].sort((a, b) => a.pullNumber - b.pullNumber);
    let prevFivePullNum = 0;

    for (const p of asc) {
      if (p.rarity === 5) {
        const pity = Math.max(1, p.pullNumber - prevFivePullNum);
        prevFivePullNum = p.pullNumber;

        let outcome: FiveStarTimelineItem['outcome'] = undefined;
        // Гарант относится только к ивентовому баннеру резонаторов.
        if (bId === '1') {
          if (guaranteedNext) {
            outcome = 'GUARANTEED';
            guaranteedNext = false;
          } else if (matchCharacter(p.name)?.rarity !== 5) {
            outcome = 'UNKNOWN';
            guaranteedNext = null;
          } else if (isStandardFiveStar(p.name)) {
            outcome = 'LOSE';
            fiftyFiftyTotal++;
            guaranteedNext = true;
          } else {
            // После неизвестного дропа лимитка могла прийти как по гаранту, так и по 50/50.
            outcome = guaranteedNext === null ? 'UNKNOWN' : 'WIN';
            if (outcome === 'WIN') {
              fiftyFiftyWins++;
              fiftyFiftyTotal++;
            }
            guaranteedNext = false;
          }
        }

        timeline.push({
          id: p.id,
          name: p.name,
          bannerId: bId,
          pity,
          time: p.time,
          outcome,
        });
      }
    }
  }

  // Сортируем ленту 5★ от самых свежих к старым
  timeline.sort((a, b) => String(b.time).localeCompare(String(a.time)) || b.id - a.id);

  const avgPity =
    timeline.length > 0
      ? Math.round(timeline.reduce((acc, x) => acc + x.pity, 0) / timeline.length)
      : 0;
  const minPity =
    timeline.length > 0 ? Math.min(...timeline.map((x) => x.pity)) : 0;
  const winRate5050 =
    fiftyFiftyTotal > 0 ? Math.round((fiftyFiftyWins / fiftyFiftyTotal) * 100) : null;

  // Определяем грейд удачи относительно математического среднего WuWa (~54 крутки на 5★)
  let luckGrade = 'A';
  let luckTitle = 'Благословение Соларис';
  let luckColor = 'text-amber-300 border-amber-400/40 bg-amber-500/15';

  if (timeline.length === 0) {
    luckGrade = '—';
    luckTitle = 'Копим на 5★';
    luckColor = 'text-gray-300 border-white/15 bg-white/5';
  } else if (avgPity <= 38) {
    luckGrade = 'SSS';
    luckTitle = 'Избранник Архонтов (Топ 5%)';
    luckColor = 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15';
  } else if (avgPity <= 50) {
    luckGrade = 'S+';
    luckTitle = 'Высокая удача (Топ 20%)';
    luckColor = 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15';
  } else if (avgPity <= 60) {
    luckGrade = 'A';
    luckTitle = 'Стабильный резонанс';
    luckColor = 'text-amber-300 border-amber-400/50 bg-amber-500/15';
  } else {
    luckGrade = 'B';
    luckTitle = 'Закалённый софт-пити';
    luckColor = 'text-rose-300 border-rose-400/50 bg-rose-500/15';
  }

  return {
    totalPulls: pulls.length,
    fiveStarCount: timeline.length,
    avgPity,
    minPity,
    winRate5050,
    guaranteedNext,
    fiftyFiftyWins,
    fiftyFiftyTotal,
    luckGrade,
    luckTitle,
    luckColor,
    timeline,
  };
}

export type PullAnalytics = NonNullable<ReturnType<typeof analyzePulls>>;

// Обновляем обе сводки только при получении истории или подтверждённом сбросе.
export function syncPullHistory(pulls: PullEntry[]) {
  const analytics = analyzePulls(pulls);
  const summary = analytics && {
    totalPulls: analytics.totalPulls,
    fiveStarCount: analytics.fiveStarCount,
    avgPity: analytics.avgPity,
    winRate5050: analytics.winRate5050,
    luckGrade: analytics.luckGrade,
    updatedAt: new Date().toISOString(),
  };
  savePullsCache(pulls);
  saveLuckSummaryCache(summary);
  return { analytics, summary };
}
