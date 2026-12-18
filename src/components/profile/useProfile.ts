import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useAuth } from '../../hooks/useAuth';
import { PlayerProfile } from '../../data/types';
import { getCharacterById } from '../../data/characters';
import { MAP_MARKERS } from '../../data/map';
import { apiGetProfile, apiSaveProfile, apiGetPulls, API_ENABLED } from '../../utils/api';
import { syncPullHistory } from '../../utils/pullAnalytics';
import { getCachedResonanceChains, getCachedLuckSummary } from '../../utils/pullMatch';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { AVATAR_FRAMES, PROFILE_TITLES } from './presets';
import { useProfileProgress } from './useProfileProgress';
import type { CropRequest } from './ProfileCropDialog';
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
  const [appearanceError, setAppearanceError] = useState('');
  const setCustom = (next: typeof custom) => {
    try {
      localStorage.setItem('ww_profile_custom_v2', JSON.stringify(next));
      updateCustom(next);
      setAppearanceError('');
      return true;
    } catch {
      setAppearanceError('Не удалось сохранить внешний вид в браузере. Проверьте свободное место или выберите меньшее изображение.');
      return false;
    }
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
  const [shareFallback, setShareFallback] = useState('');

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
    const date = typeof serverDate === 'string' ? new Date(serverDate) : null;
    const label = (d: Date) => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    if (date && Number.isFinite(date.getTime())) return `На сайте с ${label(date)}`;
    const storageKey = `ww_factual_reg_date_${user?.id ?? 'local'}`;
    try {
      const firstSeen = new Date(localStorage.getItem(storageKey) || new Date().toISOString());
      if (!Number.isFinite(firstSeen.getTime())) return 'Дата регистрации неизвестна';
      localStorage.setItem(storageKey, firstSeen.toISOString());
      return `Первый визит здесь: ${label(firstSeen)}`;
    } catch { return 'Дата регистрации неизвестна'; }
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

  const { achievements, computedLevelData } = useProfileProgress(profile, custom, pullChains, collected);

  const [cropRequest, setCropRequest] = useState<CropRequest | null>(null);
  const pickCrop = (e: React.ChangeEvent<HTMLInputElement>, kind: CropRequest['kind']) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (file) setCropRequest({ file, kind });
  };
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => pickCrop(e, 'avatar');
  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => pickCrop(e, 'banner');
  const saveCrop = (url: string) => {
    if (!cropRequest) return;
    if (setCustom({ ...custom, [cropRequest.kind === 'avatar' ? 'avatarUrl' : 'bannerUrl']: url })) {
      setCropRequest(null);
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

  const handleShare = async () => {
    const favorites = custom.favoriteCharIds.map((id) => getCharacterById(id)?.name).filter(Boolean);
    const card = [
      `Stellar Wiki · ${displayName}`,
      currentTitle?.name,
      profile.unionLevel > 0 ? `Union Level ${profile.unionLevel}` : '',
      favorites.length ? `Любимые резонаторы: ${favorites.join(', ')}` : '',
    ].filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(card);
      setShareFallback('');
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      setCopiedShare(false);
      setShareFallback(card);
    }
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
    cropRequest, setCropRequest, saveCrop, appearanceError,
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
    copiedShare, shareFallback,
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
