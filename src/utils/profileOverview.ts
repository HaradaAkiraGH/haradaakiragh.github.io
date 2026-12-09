import type { PlayerProfile } from '../data/types';

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  uid: '700134928',
  nickname: 'HaradaAkira',
  unionLevel: 80,
  signature: '',
  roster: [],
};

interface ProfileArtwork {
  avatarUrl?: string;
  bannerUrl?: string;
}

export function readProfileArtwork(): ProfileArtwork {
  try {
    const raw = localStorage.getItem('ww_profile_custom_v2') || localStorage.getItem('ww_profile_custom_v1');
    return (raw && JSON.parse(raw)) || {};
  } catch {
    return {};
  }
}
