import type { PlayerProfile } from '../data/types';

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  uid: '', nickname: '', unionLevel: 0, signature: '', roster: [],
};

export function profileIdentity(profile: PlayerProfile, nickname?: string) {
  return {
    displayName: profile.nickname || nickname || 'Ровер',
    details: `UID ${profile.uid || '—'} · UL ${profile.unionLevel || '—'}`,
  };
}

export interface ProfileCustomization {
  username: string;
  avatarUrl: string;
  bannerUrl: string;
  frameId: string;
  titleId: string;
  bio: string;
  hoursSpent: number;
  favoriteCharIds: string[];
}

export const DEFAULT_CUSTOM: ProfileCustomization = {
  username: '', avatarUrl: '', bannerUrl: '', frameId: 'none',
  titleId: '', bio: '', hoursSpent: 0, favoriteCharIds: [],
};

export function readCustomization(): ProfileCustomization {
  try {
    const raw = localStorage.getItem('ww_profile_custom_v2') || localStorage.getItem('ww_profile_custom_v1');
    return { ...DEFAULT_CUSTOM, ...(raw && JSON.parse(raw)) };
  } catch {
    return DEFAULT_CUSTOM;
  }
}
