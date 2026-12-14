import { GUIDES, type Guide } from '../data/guides';
import { BUILTIN_POSTS, NEWS } from '../data/news';
import { getAdminGuides, getAdminNews } from './adminCmsStorage';

export function readGuides(): Guide[] {
  return [
    ...getAdminGuides().map((entry) => ({
      id: entry.id,
      title: entry.title,
      tag: entry.category,
      intro: [entry.author, entry.readTime].filter(Boolean).join(' · '),
      sections: [{ heading: entry.category, body: entry.content }],
      tips: [],
    })),
    ...GUIDES,
  ];
}

export function readNews() {
  // У локальных объявлений нет даты окончания, даже в категории «Баннер».
  return {
    posts: [...getAdminNews(), ...BUILTIN_POSTS],
    banners: NEWS.filter((entry) => entry.type === 'banner'),
    patches: NEWS.filter((entry) => entry.type === 'patch'),
  };
}
