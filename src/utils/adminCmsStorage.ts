const CUSTOM_NEWS_KEY = 'ww_admin_news_v1';
const CUSTOM_GUIDES_KEY = 'ww_admin_guides_v1';

export interface AdminNewsItem {
  id: string;
  title: string;
  category: 'Обновление' | 'Ивент' | 'Баннер' | 'Система';
  date: string;
  summary: string;
  image?: string;
}

export interface AdminGuideItem {
  id: string;
  title: string;
  category: 'Новичкам' | 'Боевая механика' | 'Эхо и Билды' | 'Эндгейм';
  readTime: string;
  author: string;
  content: string;
}

export const getAdminNews = (): AdminNewsItem[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_NEWS_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items.filter((item) => typeof item?.title === 'string') : [];
  } catch {
    return [];
  }
};

export const saveAdminNews = (items: AdminNewsItem[]): boolean => {
  try {
    localStorage.setItem(CUSTOM_NEWS_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
};

export const getAdminGuides = (): AdminGuideItem[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_GUIDES_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items.filter((item) => typeof item?.title === 'string') : [];
  } catch {
    return [];
  }
};

export const saveAdminGuides = (items: AdminGuideItem[]): boolean => {
  try {
    localStorage.setItem(CUSTOM_GUIDES_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
};