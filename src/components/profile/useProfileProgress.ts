import { useMemo } from 'react';
import type { PlayerProfile } from '../../data/types';
import type { ProfileCustomization } from '../../utils/profileOverview';

export function useProfileProgress(profile: PlayerProfile, custom: ProfileCustomization, pullChains: Record<string, number>, collected: string[]) {
  const achievements = useMemo(
    () => [
      {
        id: 'a1',
        title: 'Первый шаг в Соларис-3',
        desc: 'Добавить изображение, титул, описание, UID или резонатора в профиль',
        done: Boolean(custom.avatarUrl || custom.bannerUrl || custom.titleId || (custom.frameId && custom.frameId !== 'none') || custom.bio || custom.favoriteCharIds.length || profile.uid),
        reward: 'Титул «Закон звёзд»',
      },
      {
        id: 'a2',
        title: 'Тактический отряд',
        desc: 'Собрать минимум 3 любимых резонатора на витрине',
        done: custom.favoriteCharIds.length >= 3,
        reward: 'Рамка «Золото Архонта»',
      },
      {
        id: 'a3',
        title: 'Коллекционер резонанса',
        desc: 'Импортировать крутки или заполнить витрину',
        done: Object.keys(pullChains).length > 0 || custom.favoriteCharIds.length >= 4,
        reward: 'Титул «Собиратель редкостей»',
      },
      {
        id: 'a4',
        title: 'Первопроходец Хуанлуна',
        desc: 'Отметить собранными минимум 5 точек на интерактивной карте',
        done: collected.length >= 5,
        reward: 'Титул «Доставщик солнца»',
      },
      {
        id: 'a5',
        title: 'Ветеран Соларис-3',
        desc: 'Достичь 60+ Union Level в профиле',
        done: profile.unionLevel >= 60,
        reward: 'Рамка «Астролябия Соларис»',
      },
    ],
    [pullChains, custom, collected.length, profile.unionLevel, profile.uid],
  );

  const computedLevelData = useMemo(() => {
    const doneAchievements = achievements.filter((a) => a.done).length;
    const pulledCharsCount = Object.keys(pullChains).length;
    const totalXp =
      profile.unionLevel * 120 +
      collected.length * 150 +
      pulledCharsCount * 350 +
      custom.favoriteCharIds.length * 180 +
      doneAchievements * 500 +
      custom.hoursSpent * 25;
    const lvl = 1 + Math.floor(totalXp / 500);
    const rem = totalXp % 500;
    const pct = Math.round((rem / 500) * 100);
    const era =
      lvl >= 50
        ? 'Астрал Соларис-3'
        : lvl >= 25
        ? 'Магма'
        : lvl >= 10
        ? 'Резонанс'
        : 'Пробуждение';
    return {
      level: lvl,
      shortLabel: lvl >= 1000 ? `${(lvl / 1000).toFixed(1)}K` : String(lvl),
      xpFormatted: totalXp.toLocaleString('ru-RU'),
      percent: pct,
      remainingXp: 500 - rem,
      nextLevel: lvl + 1,
      era,
    };
  }, [
    achievements,
    profile.unionLevel,
    collected.length,
    pullChains,
    custom.favoriteCharIds.length,
    custom.hoursSpent,
  ]);

  return { achievements, computedLevelData };
}
