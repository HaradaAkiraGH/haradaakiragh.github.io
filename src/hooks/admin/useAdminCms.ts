import { useState } from 'react';
import { useAuth } from '../useAuth';
import {
  getAdminNews,
  saveAdminNews,
  getAdminGuides,
  saveAdminGuides,
  AdminNewsItem,
  AdminGuideItem,
} from '../../utils/adminStorage';
import type { AdminActions } from './types';

export function useAdminCms({ notify }: Pick<AdminActions, 'notify'>) {
  const { user } = useAuth();
  const [newsList, setNewsList] = useState<AdminNewsItem[]>(() => getAdminNews());
  const [guidesList, setGuidesList] = useState<AdminGuideItem[]>(() => getAdminGuides());
  const [editingNews, setEditingNews] = useState<string | null>(null);
  const [newNews, setNewNews] = useState<Omit<AdminNewsItem, 'id'>>(() => ({
    title: '',
    category: 'Обновление',
    date: new Date().toLocaleDateString('ru-RU'),
    summary: '',
    image: '',
  }));
  const [editingGuide, setEditingGuide] = useState<string | null>(null);
  const [newGuide, setNewGuide] = useState<Omit<AdminGuideItem, 'id'>>({
    title: '',
    category: 'Эхо и Билды',
    readTime: '5 мин',
    author: user?.nickname || 'Ровер',
    content: '',
  });

  const handleAddNews = () => {
    if (!newNews.title.trim() || !newNews.summary.trim()) {
      notify('err', 'Заполните заголовок и текст новости.');
      return;
    }
    const item: AdminNewsItem = {
      ...newNews,
      id: editingNews ?? `news-${Date.now()}`,
    };
    const next = editingNews
      ? newsList.map((entry) => entry.id === editingNews ? item : entry)
      : [item, ...newsList];
    if (!saveAdminNews(next)) { notify('err', 'Браузер не смог сохранить публикацию. Черновик оставлен в форме.'); return; }
    setEditingNews(null);
    setNewsList(next);
    setNewNews({ ...newNews, title: '', summary: '', image: '' });
    notify('ok', 'Новость сохранена в этом браузере.');
  };

  const handleDeleteNews = (id: string) => {
    const next = newsList.filter((n) => n.id !== id);
    if (!saveAdminNews(next)) { notify('err', 'Браузер не смог удалить публикацию.'); return; }
    setNewsList(next);
  };

  const handleAddGuide = () => {
    if (!newGuide.title.trim() || !newGuide.content.trim()) {
      notify('err', 'Заполните заголовок и текст гайда.');
      return;
    }
    const item: AdminGuideItem = {
      ...newGuide,
      id: editingGuide ?? `guide-${Date.now()}`,
    };
    const next = editingGuide
      ? guidesList.map((entry) => entry.id === editingGuide ? item : entry)
      : [item, ...guidesList];
    if (!saveAdminGuides(next)) { notify('err', 'Браузер не смог сохранить публикацию. Черновик оставлен в форме.'); return; }
    setEditingGuide(null);
    setGuidesList(next);
    setNewGuide({ ...newGuide, title: '', content: '' });
    notify('ok', 'Гайд сохранён в этом браузере.');
  };

  const handleDeleteGuide = (id: string) => {
    const next = guidesList.filter((g) => g.id !== id);
    if (!saveAdminGuides(next)) { notify('err', 'Браузер не смог удалить публикацию.'); return; }
    setGuidesList(next);
  };

  return {
    newsList,
    guidesList,
    editingNews,
    setEditingNews,
    newNews,
    setNewNews,
    editingGuide,
    setEditingGuide,
    newGuide,
    setNewGuide,
    handleAddNews,
    handleDeleteNews,
    handleAddGuide,
    handleDeleteGuide,
  };
}

export type CmsModel = ReturnType<typeof useAdminCms>;
