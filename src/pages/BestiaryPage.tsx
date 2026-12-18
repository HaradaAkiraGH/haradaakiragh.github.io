import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus, AlertCircle, RefreshCw, ArrowLeft, Sparkles, CloudUpload, CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useBestiaryCatalog } from '../hooks/useBestiaryCatalog';
import { BestiaryFilters } from '../components/bestiary/BestiaryFilters';
import { BestiaryGrid } from '../components/bestiary/BestiaryGrid';
import { BestiaryDialogs } from '../components/bestiary/BestiaryDialogs';
import { CATEGORY_META } from '../components/bestiary/categoryMeta';
import { EMPTY_FORM, type FormState } from '../components/bestiary/entryForm';
import { apiCreateBestiary, apiUpdateBestiary, apiDeleteBestiary, type BestiaryEntry } from '../utils/api';
import { getBestiaryCounts } from '../utils/bestiaryCounts';
import { PageHeader } from '../components/ui/PageHeader';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const BestiaryPage = () => {
  const catalog = useBestiaryCatalog();
  const {
    pathname, serverEntries, loading, error, reload, shelves, materialCount, builtinCount, pendingBuiltinCount,
    activeCategory, selectCategory, unavailable, filteredEntries,
    setRarityFilter, search,
  } = catalog;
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
      {/* ==================== ШАПКА БЕСТИАРИЯ ==================== */}
      <div className="glass-panel p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0b892]">
            <Sparkles size={13} aria-hidden="true" />
            <span>БАЗА ДАННЫХ СОЛАРИС-3</span>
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

      <BestiaryFilters {...catalog} />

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
