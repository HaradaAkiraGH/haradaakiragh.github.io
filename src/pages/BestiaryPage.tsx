import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus, Search, X, AlertCircle, RefreshCw, ArrowLeft, Sparkles, CloudUpload, CheckCircle2, Filter,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useBestiaryCatalog } from '../hooks/useBestiaryCatalog';
import { BestiaryGrid } from '../components/bestiary/BestiaryGrid';
import { BestiaryDialogs } from '../components/bestiary/BestiaryDialogs';
import { CATEGORY_META } from '../components/bestiary/categoryMeta';
import { EMPTY_FORM, type FormState } from '../components/bestiary/entryForm';
import { apiCreateBestiary, apiUpdateBestiary, apiDeleteBestiary, type BestiaryEntry } from '../utils/api';
import { getBestiaryCounts } from '../utils/bestiaryCounts';
import { PageHeader } from '../components/ui/PageHeader';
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
    pathname, serverEntries, loading, error, reload, shelves, materialCount, builtinCount, pendingBuiltinCount,
    activeCategory, selectCategory, unavailable, total, filteredEntries, subFilter, setSubFilter, rarityFilter,
    setRarityFilter, search, setSearch,
  } = useBestiaryCatalog();
  useDocumentMeta({
    title: 'Бестиарий и Архив Материалов',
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
      const { pendingBuiltinMaterials } = getBestiaryCounts(serverEntries);
      const toUpload = pendingBuiltinMaterials;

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
      <div className="glass-panel p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0b892]">
            <Sparkles size={13} aria-hidden="true" />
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
                className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-glass-border text-ivory transition-colors focus-ring shrink-0"
                aria-label="Вернуться ко всем полкам"
                title="Вернуться ко всем полкам"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div className="min-w-0">
              <PageHeader
                title={activeCategory ? `Архив: ${activeCategory}` : 'Бестиарий Соларис-3'}
                description={
                  activeCategory
                    ? CATEGORY_META.get(activeCategory)?.subtitle ?? `Все записи категории «${activeCategory}»`
                    : `Материалы (${materialCount}), оружие, Эхо и враги Wuthering Waves`
                }
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={syncMaterialsToSupabase}
                disabled={busy}
                className="ui-secondary text-xs disabled:opacity-50"
              >
                <CloudUpload size={15} className="text-[#e0b892]" />
                <span>
                  {pendingBuiltinCount > 0
                    ? `Синхронизировать базу (${pendingBuiltinCount} из ${builtinCount})`
                    : `Базовый набор (${builtinCount})`}
                </span>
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
                className="ui-primary text-xs sm:text-sm"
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
              className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors focus-ring ${
                activeCategory === null
                  ? 'bg-ivory text-bg border-transparent'
                  : 'bg-white/[0.04] border-glass-border text-gray-300 hover:text-ivory'
              }`}
            >
              Все полки · {total}
            </button>

            {shelves.map((sh) => (
              <button
                key={sh.category}
                type="button"
                onClick={() => selectCategory(sh.category)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors focus-ring ${
                  activeCategory === sh.category
                    ? 'bg-ivory text-bg border-transparent'
                    : 'bg-white/[0.04] border-glass-border text-gray-300 hover:text-ivory'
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
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors focus-ring ${
                      subFilter === sub
                        ? 'bg-white/[0.12] border-[rgb(var(--rim)/50%)] text-ivory'
                        : 'bg-white/[0.03] border-glass-border text-gray-400 hover:text-ivory'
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
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors focus-ring ${
                    rarityFilter === r
                      ? 'bg-ivory text-bg border-transparent'
                      : 'bg-white/[0.03] border-glass-border text-gray-400 hover:text-ivory'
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
