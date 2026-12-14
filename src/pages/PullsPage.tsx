// Pull Tracker: импорт истории круток, аналитика удачи (50/50 winrate + цветовая лента 5★ пити),
// иконки оружия и портреты персонажей, сохранение созвездий S0–S6 для витрины профиля
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Link2,
  Trash2,
  AlertCircle,
  Star,
  Dice5,
  RefreshCw,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiGetPulls, apiImportPulls, apiDeletePulls, PullsData } from '../utils/api';
import { syncPullHistory, type PullAnalytics, RARITY_COLORS } from '../utils/pullAnalytics';
import { PullAnalyticsPanel } from '../components/pulls/PullAnalyticsPanel';
import '../components/characters/encyclopedia.css';
import { FilterDropdown } from '../components/ui/FilterDropdown';
import { BannerStats } from '../components/pulls/BannerStats';
import { PullItemThumb } from '../components/pulls/PullItemThumb';
import {
  matchCharacter,
  matchWeapon,
} from '../utils/pullMatch';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const BANNER_LABELS: Record<string, string> = {
  '1': 'Ивентовый резонатор',
  '2': 'Ивентовое оружие',
  '3': 'Стандартный резонатор',
  '4': 'Стандартное оружие',
  '5': 'Баннер новичка',
  '6': 'Селектор новичка',
  '7': 'Выбор резонатора',
  '8': 'Особое соглашение',
};

// В импортированной истории встречается старое написание названия.
function normalizeHistory(data: PullsData): PullsData {
  const fix = (name: string) => name.replace(/Full-Range Modualtion/gi, 'Full-Range Modulation');
  return {
    pulls: data.pulls.map(p => ({ ...p, name: fix(p.name) })),
    banners: (data.banners ?? []).map(b => ({ ...b, name: fix(b.name) })),
    stats: Object.fromEntries(Object.entries(data.stats).map(([id, stat]) =>
      [id, stat?.lastFiveName ? { ...stat, lastFiveName: fix(stat.lastFiveName) } : stat],
    )),
  };
}

export const PullsPage = () => {
  useDocumentMeta({
    title: 'Крутки и Аналитика Удачи — Stellar Wiki',
    description: 'Импорт истории круток Wuthering Waves, статистика 50/50, лента пити и иконки оружия.',
  });

  const { token } = useAuth();
  const [data, setData] = useState<PullsData | null>(null);
  const [luckAnalytics, setLuckAnalytics] = useState<PullAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    imported: number;
    perBanner: Record<string, number>;
  } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [importDebug, setImportDebug] = useState<string | null>(null);

  // Фильтры списка круток
  const [rarityFilter, setRarityFilter] = useState<'all' | 5 | 4>('all');
  const [bannerFilter, setBannerFilter] = useState<string>('all');

  const load = async (signal?: AbortSignal) => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const d = normalizeHistory(await apiGetPulls(token));
      if (signal?.aborted) return;
      setData(d);
      setLuckAnalytics(syncPullHistory(d.pulls).analytics);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const doImport = async () => {
    if (!token || !url.trim()) return;
    setImporting(true);
    setError(null);
    setImportResult(null);
    setImportDebug(null);
    try {
      const res = await apiImportPulls(token, url.trim());
      setImportResult({ imported: res.imported, perBanner: res.perBanner });
      setUrl('');
      await load();
    } catch (e: any) {
      setError(e instanceof Error ? e.message : 'Импорт не удался');
      setImportDebug(e?.payload?.debug ? JSON.stringify(e.payload.debug, null, 2) : null);
    } finally {
      setImporting(false);
    }
  };

  const doReset = async () => {
    if (!token) return;
    if (!window.confirm('Удалить всю историю круток? Это необратимо.')) return;
    try {
      await apiDeletePulls(token);
      setData(null);
      setLuckAnalytics(syncPullHistory([]).analytics);
      setBannerFilter('all');
      setRarityFilter('all');
      await load();
      setImportResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка удаления');
    }
  };

  const bannerName = (id: string) =>
    data?.banners?.find((b) => b.id === id)?.name ?? BANNER_LABELS[id] ?? `Баннер ${id}`;

  const bannerIds = data?.banners.length ? data.banners.map(b => b.id) : ['1', '2', '3', '4'];

  const filteredPulls = useMemo(() => {
    if (!data?.pulls) return [];
    return data.pulls.filter((p) => {
      if (rarityFilter !== 'all' && p.rarity !== rarityFilter) return false;
      if (bannerFilter !== 'all' && p.bannerId !== bannerFilter) return false;
      return true;
    });
  }, [data, rarityFilter, bannerFilter]);

  return (
    <div className="space-y-4 pb-8 [--warm:#efbd93] [overflow-wrap:anywhere]">
      <header className="glass-panel amber-edge p-4 sm:p-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="archive-eyebrow"><Dice5 size={16} /> Аналитика 50/50</p>
            <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight">История круток</h1>
          </div>
          <button onClick={() => setHelpOpen(true)} className="ui-secondary focus-ring text-xs px-4">
            <HelpCircle size={15} /> Как получить ссылку
          </button>
        </div>

        {error && (
          <p className="mt-4 flex items-start gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
          </p>
        )}
        {importDebug && (
          <pre className="px-4 py-3 rounded-xl bg-bg-secondary border border-glass-border text-[11px] text-gray-300 overflow-x-auto max-h-64 overflow-y-auto">
            {importDebug}
          </pre>
        )}
        {importResult && (
          <p role="status" className="mt-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
            Импортировано: <b>{importResult.imported}</b> круток
            {Object.entries(importResult.perBanner).map(([b, n]) => (
              <span key={b} className="ml-2 text-xs text-emerald-400">
                ({bannerName(b)}: {n})
              </span>
            ))}
          </p>
        )}

        {/* Панель импорта */}
        <div className="border-t border-white/10 mt-4 pt-4">
          <h3 className="text-base font-bold text-ivory mb-3 flex items-center gap-2">
            <Link2 size={17} className="text-accent-light" /> Импорт из игры
          </h3>
          <div className="flex gap-2 flex-wrap">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-label="Ссылка на историю круток"
              placeholder="Ссылка на историю круток"
              className="w-full sm:flex-1 min-w-0 bg-black/30 border border-glass-border rounded-full px-4 py-2.5 text-sm text-ivory placeholder-gray-400 focus-ring"
            />
            <button
              onClick={doImport}
              disabled={loading || importing || !url.trim()}
              className="ui-primary focus-ring disabled:opacity-60 flex-1 sm:flex-none text-xs"
            >
              {importing && <RefreshCw size={14} className="animate-spin" />}
              {importing ? 'Импорт...' : 'Импортировать'}
            </button>
            <button
              disabled={loading || importing || !data?.pulls.length}
              onClick={doReset}
              className="ui-secondary focus-ring text-xs hover:text-rose-300"
              title="Удалить всю историю"
            >
              <Trash2 size={14} /> Сброс
            </button>
          </div>
        </div>
      </header>

      {luckAnalytics && <PullAnalyticsPanel luckAnalytics={luckAnalytics} bannerName={bannerName} />}

      <section className="glass-panel p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <h2 className="font-bold text-lg">Баннеры</h2>
          <div className="w-full sm:w-auto [&_button]:w-full [&_ul]:max-w-full sm:[&_ul]:max-w-[320px] [&_ul]:max-h-64 [&_ul]:overflow-y-auto">
            <FilterDropdown
              value={bannerFilter}
              onChange={setBannerFilter}
              ariaLabel="Выбор баннера"
              align="end"
              options={[
                { value: 'all', label: 'Все баннеры' },
                ...bannerIds.map(id => ({ value: id, label: bannerName(id) })),
              ]}
            />
          </div>
        </div>
        {loading ? (
          <p className="text-sm text-gray-300">Загрузка…</p>
        ) : (
          <BannerStats data={data} bannerName={bannerName} ids={bannerFilter === 'all' ? bannerIds : [bannerFilter]} />
        )}

        {data && data.pulls.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-ivory flex items-center gap-2">
                <Star size={18} className="text-[#efbd93]" /> Журнал круток ({filteredPulls.length})
              </h3>
              <div className="flex gap-2">
                {(['all', 5, 4] as const).map((r) => (
                  <button
                    key={String(r)}
                    type="button"
                    onClick={() => setRarityFilter(r)}
                    aria-pressed={rarityFilter === r}
                    className="filter-pill focus-ring"
                  >
                    {r === 'all' ? 'Все' : `${r}★`}
                  </button>
                ))}
              </div>
            </div>
            {!filteredPulls.length && <p className="text-sm text-gray-300">По этим фильтрам круток нет.</p>}

            <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredPulls.slice(0, 150).map((p) => {
                const c = matchCharacter(p.name);
                const w = !c ? matchWeapon(p.name, p.bannerId, p.rarity) : undefined;
                return (
                  <div
                    key={p.id}
                    className={`grid grid-cols-[auto_1fr_auto] sm:flex items-center gap-x-2 gap-y-1 py-2 px-3 rounded-xl border transition-colors ${
                      p.rarity === 5
                        ? 'bg-accent/10 border-accent/25'
                        : p.rarity === 4
                        ? 'bg-white/[0.05] border-white/10'
                        : 'bg-white/[0.02] border-transparent hover:bg-glass-hover'
                    }`}
                  >
                    <PullItemThumb bannerId={p.bannerId} name={p.name} rarity={p.rarity} size="sm" />

                    <span className="text-xs text-gray-300 font-mono sm:w-11 shrink-0">
                      #{p.pullNumber}
                    </span>

                    <span
                      className={`text-xs font-bold w-14 shrink-0 ${RARITY_COLORS[p.rarity]}`}
                    >
                      {'★'.repeat(p.rarity)}
                    </span>

                    <div className="col-span-2 flex-1 min-w-0">
                      {c ? (
                        <Link
                          to={`/characters/${c.id}`}
                          className="text-sm font-bold text-ivory hover:text-accent block"
                        >
                          {p.name}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-ivory block">
                          {p.name}
                        </span>
                      )}
                      <span className="text-[10px] text-gray-300">
                        {c ? `Резонатор · ${c.element}` : w ? `Оружие · ${w.label}` : 'Предмет'}
                      </span>
                    </div>

                    <span className="text-xs text-gray-300 max-w-[28%] hidden sm:inline">
                      {bannerName(p.bannerId)}
                    </span>
                    <span className="text-xs text-gray-300 shrink-0 tabular-nums">
                      {new Date(p.time).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </section>

      {/* Инструкция */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="glass-panel w-full max-w-2xl p-6 animate-slide-up max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-ivory mb-4">Как достать URL круток</h3>
            <p className="text-xs text-yellow-200 bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-3 py-2 mb-3">
              Только для <b>Windows</b>. Для Mac/Linux используй ручной путь на{' '}
              <a
                href="https://wuwatracker.com/import"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-accent-light"
              >
                wuwatracker.com/import
              </a>
              .
            </p>
            <ol className="space-y-3 text-sm text-gray-300 list-decimal list-inside">
              <li>
                Запусти <b>Wuthering Waves</b> и открой в игре <b>Convene History</b> (историю круток)
              </li>
              <li>
                Открой <b>Windows PowerShell</b> (Win+R ➔ <code>powershell</code> ➔ Enter)
              </li>
              <li>
                Вставь эту команду целиком:
                <pre className="mt-2 p-3 rounded-lg bg-bg-secondary text-xs text-accent-light overflow-x-auto select-all cursor-text">
                  {'iwr -UseBasicParsing -Headers @{"User-Agent"="Mozilla/5.0"} https://raw.githubusercontent.com/wuwatracker/wuwatracker/747a48b1b994baa9c372a4fb933ea7588428bd4b/import.ps1 | iex'}
                </pre>
              </li>
              <li>Скрипт сам найдёт игру, прочитает лог и скопирует URL в буфер обмена</li>
              <li>Вставь URL в поле выше и нажми «Импортировать»</li>
            </ol>
            <button
              onClick={() => setHelpOpen(false)}
              className="mt-5 w-full ui-primary focus-ring"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
};