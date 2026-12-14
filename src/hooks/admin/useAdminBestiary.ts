import { useEffect, useMemo, useState } from 'react';
import { apiGetBestiary, apiCreateBestiary, BestiaryEntry } from '../../utils/api';
import { getBestiaryCounts } from '../../utils/bestiaryCounts';
import type { AdminActions } from './types';

export function useAdminBestiary({ token, notify, setBusy }: AdminActions) {
  const [bestiaryEntries, setBestiaryEntries] = useState<BestiaryEntry[]>([]);
  const [bestiarySearch, setBestiarySearch] = useState('');
  const [newBestiaryItem, setNewBestiaryItem] = useState({
    category: 'Материалы',
    name: '',
    rarity: 4,
    description: '',
    image: '',
    source: '',
  });

  useEffect(() => {
    apiGetBestiary()
      .then((r: any) => setBestiaryEntries(r.entries ?? []))
      .catch(() => {});
  }, []);

  const counts = useMemo(() => getBestiaryCounts(bestiaryEntries), [bestiaryEntries]);
  const allBestiaryMerged = counts.mergedEntries;

  const handleAddBestiaryEntry = async () => {
    if (!token || !newBestiaryItem.name.trim()) {
      notify('err', 'Укажи название предмета Бестиария');
      return;
    }
    setBusy(true);
    try {
      await apiCreateBestiary(token, {
        category: newBestiaryItem.category,
        name: newBestiaryItem.name.trim(),
        rarity: newBestiaryItem.rarity,
        description: newBestiaryItem.description,
        image: newBestiaryItem.image.trim() || null,
        props: newBestiaryItem.source ? { Источник: newBestiaryItem.source } : {},
        tags: newBestiaryItem.category.toLowerCase(),
      });
      const r = await apiGetBestiary();
      setBestiaryEntries(r.entries ?? []);
      setNewBestiaryItem({
        ...newBestiaryItem,
        name: '',
        description: '',
        image: '',
        source: '',
      });
      notify('ok', 'Предмет добавлен в Бестиарий!');
    } catch (e: any) {
      notify('err', e instanceof Error ? e.message : 'Ошибка создания');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncBuiltinMaterials = async () => {
    if (!token) return;
    setBusy(true);
    try {
      const toUpload = counts.pendingBuiltinMaterials;
      let uploaded = 0;
      for (const m of toUpload) {
        await apiCreateBestiary(token, {
          category: 'Материалы',
          name: m.name,
          rarity: m.rarity,
          description: m.description,
          image: m.image,
          props: { Подкатегория: m.subcategory, ...m.props },
          tags: `${m.subcategory.toLowerCase()}, ${m.tags}`,
        });
        uploaded++;
      }
      const r = await apiGetBestiary();
      setBestiaryEntries(r.entries ?? []);
      notify(
        'ok',
        uploaded > 0
          ? `В базу Supabase выгружено ${uploaded} новых материалов!`
          : `Все ${counts.builtinCount} базовых материалов уже синхронизированы с БД.`,
      );
    } catch (e: any) {
      notify('err', e instanceof Error ? e.message : 'Ошибка синхронизации');
    } finally {
      setBusy(false);
    }
  };

  return {
    token,
    allBestiaryMerged,
    counts,
    setBestiaryEntries,
    bestiarySearch,
    setBestiarySearch,
    newBestiaryItem,
    setNewBestiaryItem,
    handleAddBestiaryEntry,
    handleSyncBuiltinMaterials,
  };
}

export type BestiaryModel = ReturnType<typeof useAdminBestiary>;
