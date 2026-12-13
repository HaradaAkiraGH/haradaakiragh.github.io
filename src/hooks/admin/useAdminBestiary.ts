import { useEffect, useMemo, useState } from 'react';
import { apiGetBestiary, apiCreateBestiary, BestiaryEntry } from '../../utils/api';
import { BUILTIN_MATERIALS, getBuiltinMaterialsAsEntries } from '../../data/materialsCatalog';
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

  const allBestiaryMerged = useMemo(() => {
    const builtin = getBuiltinMaterialsAsEntries();
    return [...bestiaryEntries, ...builtin];
  }, [bestiaryEntries]);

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

  const handleSync163Materials = async () => {
    if (!token) return;
    setBusy(true);
    try {
      const existingNames = new Set(
        bestiaryEntries
          .filter((e) => e.category === 'Материалы')
          .map((e) => e.name.toLowerCase()),
      );
      const toUpload = BUILTIN_MATERIALS.filter(
        (m) => !existingNames.has(m.name.toLowerCase()),
      );
      let count = 0;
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
        count++;
      }
      const r = await apiGetBestiary();
      setBestiaryEntries(r.entries ?? []);
      notify(
        'ok',
        count > 0
          ? `В базу Supabase выгружено ${count} новых материалов!`
          : 'Все 163 материала уже синхронизированы с БД.',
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
    setBestiaryEntries,
    bestiarySearch,
    setBestiarySearch,
    newBestiaryItem,
    setNewBestiaryItem,
    handleAddBestiaryEntry,
    handleSync163Materials,
  };
}

export type BestiaryModel = ReturnType<typeof useAdminBestiary>;
