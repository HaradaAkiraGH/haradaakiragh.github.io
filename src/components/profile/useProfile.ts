import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useAuth } from '../../hooks/useAuth';
import { PlayerProfile } from '../../data/types';
import { MAP_MARKERS } from '../../data/map';
import { apiGetProfile, apiSaveProfile, apiGetPulls, API_ENABLED } from '../../utils/api';
import { syncPullHistory } from '../../utils/pullAnalytics';
import { getCachedResonanceChains, getCachedLuckSummary } from '../../utils/pullMatch';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { AVATAR_FRAMES, PROFILE_TITLES } from './presets';
import { compressImageFile } from '../../utils/profileImage';
import { DEFAULT_PLAYER_PROFILE, profileIdentity, readCustomization } from '../../utils/profileOverview';

export const useProfile = () => {
  useDocumentMeta({
    title: 'Профиль — Stellar Wiki',
    description: 'Персональный профиль Ровера: кастомизация, титулы Wuthering Waves, созвездия S0–S6 и достижения.',
  });

  const { user, token } = useAuth();
  const [profile, setProfile] = useLocalStorage<PlayerProfile>('ww_profile', DEFAULT_PLAYER_PROFILE);
  const { displayName, details } = profileIdentity(profile, user?.nickname);
  const [custom, updateCustom] = useState(readCustomization);
  const setCustom = (next: typeof custom) => {
    updateCustom(next);
    localStorage.setItem('ww_profile_custom_v2', JSON.stringify(next));
  };
  const [collected] = useLocalStorage<string[]>('ww_map_collected', []);

  // Созвездия из круток (S0–S6) и сводка удачи
  const [pullChains, setPullChains] = useState<Record<string, number>>(() =>
    getCachedResonanceChains(),
  );
  const [luckSummary, setLuckSummary] = useState(() => getCachedLuckSummary());

  // Вкладки профиля
  const [activeSection, setActiveSection] = useState<
    'main' | 'showcase' | 'favorites' | 'achievements'
  >('main');

  const [viewAsVisitor, setViewAsVisitor] = useState(false);

  const [appearanceModal, setAppearanceModal] = useState<
    null | 'frames' | 'titles' | 'banner' | 'avatar'
  >(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Реальный статус «В сети» / «Не в сети»
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsBrowserOnline(true);
    const onOffline = () => setIsBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Фактическая дата регистрации аккаунта
  const factualRegistrationDate = useMemo(() => {
    const anyUser = user as unknown as Record<string, unknown> | null;
    const serverDate = anyUser?.createdAt || anyUser?.created_at;
    if (typeof serverDate === 'string' && serverDate) {
      const parsed = new Date(serverDate);
      if (!isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
      }
    }
    const storageKey = `ww_factual_reg_date_${user?.id ?? 'local'}`;
    let savedIso = localStorage.getItem(storageKey);
    if (!savedIso) {
      savedIso = new Date().toISOString();
      localStorage.setItem(storageKey, savedIso);
    }
    const d = new Date(savedIso);
    if (isNaN(d.getTime())) return '20 октября 2026 г.';
    return d.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [user]);

  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);

  // Подгружаем профиль и крутки с сервера для автоматического подсчёта S0–S6
  useEffect(() => {
    if (!API_ENABLED || !token) return;
    let cancelled = false;
    apiGetProfile(token)
      .then((srv) => {
        if (!cancelled && srv.roster && srv.roster.length > 0) {
          setProfile((prev) => ({
            ...prev,
            uid: srv.uid || prev.uid,
            roster: srv.roster.map((r) => ({
              characterId: r.characterId,
              level: r.level,
              weapon: r.weapon,
              echoSet: r.echoSet,
            })),
          }));
        }
      })
      .catch(() => {});

    apiGetPulls(token)
      .then((pullsData) => {
        if (!cancelled && pullsData.pulls) {
          setLuckSummary(syncPullHistory(pullsData.pulls).summary);
          setPullChains(getCachedResonanceChains());
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);


  const currentFrame = useMemo(
    () => AVATAR_FRAMES.find((f) => f.id === custom.frameId) ?? AVATAR_FRAMES[0],
    [custom.frameId],
  );
  const currentTitle = useMemo(
    () => PROFILE_TITLES.find((t) => t.id === custom.titleId),
    [custom.titleId],
  );

  const mapPercent = useMemo(
    () => Math.round((collected.length / Math.max(1, MAP_MARKERS.length)) * 100),
    [collected],
  );

  const achievements = useMemo(
    () => [
      {
        id: 'a1',
        title: 'Первый шаг в Соларис-3',
        desc: 'Создать и кастомизировать личный профиль Ровера',
        done: true,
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
    [pullChains, custom.favoriteCharIds.length, collected.length, profile.unionLevel],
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
    const lvl = Math.max(1, Math.floor(totalXp / 500));
    const rem = totalXp % 500;
    const pct = Math.max(4, Math.round((rem / 500) * 100));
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

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 420, 420);
      setCustom({ ...custom, avatarUrl: dataUrl });
    } catch {
      // игнорируем ошибку чтения
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1440, 520);
      setCustom({ ...custom, bannerUrl: dataUrl });
    } catch {
      // игнорируем ошибку чтения
    }
  };

  const syncUidToServer = async (nextUid: string) => {
    if (!API_ENABLED || !token) return;
    try {
      await apiSaveProfile(token, {
        uid: nextUid,
        roster: profile.roster.map((r) => ({
          characterId: r.characterId,
          level: r.level,
          weapon: r.weapon,
          echoSet: r.echoSet,
          source: 'manual' as const,
        })),
      });
    } catch {
      // локальная копия уже сохранена
    }
  };

  const toggleFavoriteChar = (charId: string) => {
    const exists = custom.favoriteCharIds.includes(charId);
    const next = exists
      ? custom.favoriteCharIds.filter((id) => id !== charId)
      : [...custom.favoriteCharIds, charId];
    setCustom({ ...custom, favoriteCharIds: next });
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const bioLines = useMemo(
    () =>
      custom.bio
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    [custom.bio],
  );

  return {
    factualRegistrationDate,
    avatarFileInputRef,
    bannerFileInputRef,
    currentFrame,
    currentTitle,
    handleAvatarUpload,
    handleBannerUpload,
    handleShare,
    bioLines,
    profile,
    custom,
    pullChains,
    luckSummary,
    viewAsVisitor,
    setViewAsVisitor,
    setAppearanceModal,
    setSettingsModalOpen,
    copiedShare,
    isBrowserOnline,
    displayName,
    details,
    mapPercent,
    achievements,
    computedLevelData,
    toggleFavoriteChar,
    activeSection,
    setActiveSection,
    setCustom,
    appearanceModal,
    syncUidToServer,
    setProfile,
    settingsModalOpen,
  };
};

export type ProfileModel = ReturnType<typeof useProfile>;
