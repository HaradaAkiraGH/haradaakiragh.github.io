import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus, Search, X, Archive, AlertCircle, RefreshCw, ArrowLeft, Sparkles, CloudUpload, CheckCircle2, Filter,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useBestiaryCatalog } from '../hooks/useBestiaryCatalog';
import { BestiaryGrid } from '../components/bestiary/BestiaryGrid';
import { BestiaryDialogs } from '../components/bestiary/BestiaryDialogs';
import { CATEGORY_META } from '../components/bestiary/categoryMeta';
import { EMPTY_FORM, type FormState } from '../components/bestiary/entryForm';
import { apiCreateBestiary, apiUpdateBestiary, apiDeleteBestiary, type BestiaryEntry } from '../utils/api';
import { BUILTIN_MATERIALS } from '../data/materialsCatalog';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const MATERIAL_SUBCATEGORIES = [
  'all',
  'Вознесение (Боссы)',
  'Диковинки мира',
  'Еженедельные боссы',
  'Оружие и Форте',
  'Дроп с врагов',
  'Опыт и Валюта',
] as const;

export const BestiaryPage = () => {
  const {
    pathname, serverEntries, loading, error, reload, shelves, materialCount, activeCategory, selectCategory,
    unavailable, total, filteredEntries, subFilter, setSubFilter, rarityFilter, setRarityFilter, search, setSearch,
  } = useBestiaryCatalog();
  useDocumentMeta({
    title: 'Бестиарий и Архив Материалов — Stellar Wiki',
    description: `Материалы (${materialCount}), оружие, Эхо и враги Wuthering Waves.`,
    path: pathname,
  });

  const { user, token } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [previousPath, setPreviousPath] = useState(pathname);
  const [detail, setDetail] = useState<BestiaryEntry | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  if (previousPath !== pathname) {
    setPreviousPath(pathname);
    setDetail(null);
    setForm(null);
  }

  const syncMaterialsToSupabase = async () => {
    if (!token || !isAdmin) return;
    setBusy(true);
    setSyncStatus('Синхронизация встроенных материалов с базой Supabase…');
    try {
      const existingNames = new Set(
        serverEntries
          .filter((e) => e.category === 'Материалы')
          .map((e) => e.name.toLowerCase()),
      );
      const toUpload = BUILTIN_MATERIALS.filter(
        (m) => !existingNames.has(m.name.toLowerCase()),
      );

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
      await reload();
      setSyncStatus(
        uploaded > 0
          ? `Успешно записано в БД Supabase: ${uploaded} материалов!`
          : 'Все встроенные материалы уже синхронизированы с БД Supabase.',
      );
      setTimeout(() => setSyncStatus(null), 5000);
    } catch (e) {
      setSyncStatus(e instanceof Error ? e.message : 'Ошибка синхронизации');
    } finally {
      setBusy(false);
    }
  };

  const saveForm = async () => {
    if (!form || !token) return;
    if (!form.category.trim() || !form.name.trim()) {
      setMsg('Категория и название обязательны');
      return;
    }
    setBusy(true);
    setMsg(null);
    const props: Record<string, string> = {};
    form.props.forEach((p) => {
      if (p.k.trim()) props[p.k.trim()] = p.v;
    });
    const payload = {
      category: form.category.trim(),
      name: form.name.trim(),
      rarity: form.rarity === '' ? null : Number(form.rarity),
      description: form.description,
      image: form.image.trim() || null,
      tags: form.tags,
      props,
    };
    try {
      if (form.id === null || form.id >= 9000) {
        await apiCreateBestiary(token, payload);
      } else {
        await apiUpdateBestiary(token, form.id, payload);
      }
      setForm(null);
      await reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Не удалось сохранить');
    } finally {
      setBusy(false);
    }
  };

  const removeEntry = async (id: number) => {
    if (!token) return;
    if (id >= 9000) {
      window.alert(
        'Это встроенный материал базового каталога. Ты можешь переопределить его через «Изменить».',
      );
      return;
    }
    if (!window.confirm('Удалить запись из базы? Это необратимо.')) return;
    setBusy(true);
    try {
      await apiDeleteBestiary(token, id);
      setDetail(null);
      await reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Не удалось удалить');
    } finally {
      setBusy(false);
    }
  };

  if (unavailable && !loading && !error) return <Navigate to="/bestiary" replace />;

  return (
    <div className="space-y-6 pb-10 w-full">
      <style>{`
        main > div {
          max-width: 1540px !important;
        }
      `}</style>

      {/* ==================== ШАПКА БЕСТИАРИЯ ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-accent-light mb-1">
            <Sparkles size={13} />
            <span>БАЗА ДАННЫХ СОЛАРИС-3 · ПАТЧ 3.7</span>
            {loading && <RefreshCw size={12} className="animate-spin text-accent-light ml-1" />}
          </div>
          <div className="flex items-center gap-3">
            {activeCategory && (
              <button
                type="button"
                onClick={() => {
                  selectCategory(null);
                  setRarityFilter('all');
                }}
                className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-ivory transition-all"
                title="Вернуться ко всем полкам"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h1 className="text-3xl sm:text-4xl font-black text-white flex items-center gap-3">
              <Archive size={28} className="text-accent-light" />
              <span>{activeCategory ? `Архив: ${activeCategory}` : 'Бестиарий Соларис-3'}</span>
            </h1>
          </div>
          <p className="text-gray-400 text-sm mt-1">
            {activeCategory
              ? CATEGORY_META.get(activeCategory)?.subtitle ?? `Все записи категории «${activeCategory}»`
              : `Материалы (${materialCount}), оружие, Эхо и враги Wuthering Waves`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={syncMaterialsToSupabase}
                disabled={busy}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-ivory transition-all focus-ring disabled:opacity-50"
              >
                <CloudUpload size={15} className="text-accent-light" />
                <span>Синхронизировать базовый набор ({BUILTIN_MATERIALS.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setForm({
                    ...EMPTY_FORM,
                    category: activeCategory || 'Материалы',
                    props: [{ k: 'Источник', v: '' }],
                  });
                  setMsg(null);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs sm:text-sm font-extrabold hover:brightness-105 transition-all focus-ring"
              >
                <Plus size={16} />
                <span>Добавить запись</span>
              </button>
            </>
          )}
        </div>
      </div>

      {syncStatus && (
        <div className="glass-panel px-4 py-3 flex items-center gap-2.5 border-emerald-400/40 text-emerald-200 text-xs font-bold">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{syncStatus}</span>
        </div>
      )}

      {error && (
        <div className="glass-panel p-4 flex items-center gap-3">
          <AlertCircle size={18} className="text-amber-400 shrink-0" />
          <p className="text-xs text-gray-300 flex-1">
            Сервер временно недоступен ({error}) — отображается встроенный архив Соларис-3.
          </p>
          <button
            onClick={reload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-glass border border-glass-border text-xs hover:border-accent/40"
          >
            <RefreshCw size={13} /> Обновить
          </button>
        </div>
      )}

      {/* ==================== ПАНЕЛЬ ПОИСКА И ПОЛОК ==================== */}
      <div className="glass-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по материалам, оружию, боссам или имени персонажа..."
              className="pl-10 pr-9 py-2.5 bg-[#090a10] border border-white/12 rounded-xl text-sm text-ivory placeholder-gray-500 focus-ring w-full"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectCategory(null)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                activeCategory === null
                  ? 'bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] border-transparent shadow'
                  : 'bg-white/[0.04] border-white/10 text-gray-300 hover:text-white'
              }`}
            >
              Все полки · {total}
            </button>

            {shelves.map((sh) => (
              <button
                key={sh.category}
                type="button"
                onClick={() => selectCategory(sh.category)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                  activeCategory === sh.category
                    ? 'bg-accent/25 border-accent text-accent-light shadow-glow-sm'
                    : 'bg-white/[0.04] border-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {sh.category} · {sh.count || '…'}
              </button>
            ))}
          </div>
        </div>

        {(activeCategory !== null || search.trim().length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            {activeCategory === 'Материалы' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {MATERIAL_SUBCATEGORIES.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubFilter(sub)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      subFilter === sub
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {sub === 'all' ? `Все типы материалов (${materialCount})` : sub}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-gray-400 flex items-center gap-1.5">
                <Filter size={13} className="text-accent-light" />
                <span>Найдено предметов: {filteredEntries.length}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              {(['all', 5, 4, 3, 2] as const).map((r) => (
                <button
                  key={String(r)}
                  type="button"
                  onClick={() => setRarityFilter(r)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-all ${
                    rarityFilter === r
                      ? 'bg-accent/25 border-accent text-accent-light'
                      : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {r === 'all' ? 'Все ★' : `${r}★`}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {loading && (unavailable || (activeCategory && !filteredEntries.length)) ? (
        <p role="status">Загрузка категории…</p>
      ) : (
        <BestiaryGrid
          activeCategory={activeCategory} search={search} shelves={shelves}
          filteredEntries={filteredEntries} selectCategory={selectCategory} setDetail={setDetail}
        />
      )}
      <BestiaryDialogs
        detail={detail} setDetail={setDetail} form={form} setForm={setForm} isAdmin={isAdmin}
        busy={busy} msg={msg} removeEntry={removeEntry} saveForm={saveForm}
      />
    </div>
  );
};
