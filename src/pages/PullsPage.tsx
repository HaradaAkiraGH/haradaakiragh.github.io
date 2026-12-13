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
  Filter,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiGetPulls, apiImportPulls, apiDeletePulls, PullsData } from '../utils/api';
import { analyzePulls, RARITY_COLORS } from '../utils/pullAnalytics';
import { PullAnalyticsPanel } from '../components/pulls/PullAnalyticsPanel';
import { BannerStats } from '../components/pulls/BannerStats';
import { PullItemThumb } from '../components/pulls/PullItemThumb';
import {
  matchCharacter,
  matchWeapon,
  savePullsCache,
  saveLuckSummaryCache,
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

export const PullsPage = () => {
  useDocumentMeta({
    title: 'Крутки и Аналитика Удачи — Stellar Wiki',
    description: 'Импорт истории круток Wuthering Waves, статистика 50/50, лента пити и иконки оружия.',
  });

  const { token } = useAuth();
  const [data, setData] = useState<PullsData | null>(null);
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

  const load = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const d = await apiGetPulls(token);
      setData(d);
      if (d.pulls) {
        savePullsCache(d.pulls);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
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
      savePullsCache([]);
      await load();
      setImportResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка удаления');
    }
  };

  const bannerName = (id: string) =>
    data?.banners?.find((b) => b.id === id)?.name ?? BANNER_LABELS[id] ?? `Баннер ${id}`;

  const luckAnalytics = useMemo(() => analyzePulls(data?.pulls ?? []), [data]);

  // Сохраняем сводку удачи в кэш для отображения в Профиле
  useEffect(() => {
    if (!luckAnalytics) return;
    saveLuckSummaryCache({
      totalPulls: luckAnalytics.totalPulls,
      fiveStarCount: luckAnalytics.fiveStarCount,
      avgPity: luckAnalytics.avgPity,
      winRate5050: luckAnalytics.winRate5050,
      luckGrade: luckAnalytics.luckGrade,
      updatedAt: new Date().toISOString(),
    });
  }, [luckAnalytics]);

  const filteredPulls = useMemo(() => {
    if (!data?.pulls) return [];
    return data.pulls.filter((p) => {
      if (rarityFilter !== 'all' && p.rarity !== rarityFilter) return false;
      if (bannerFilter !== 'all' && p.bannerId !== bannerFilter) return false;
      return true;
    });
  }, [data, rarityFilter, bannerFilter]);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Шапка */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-3xl font-bold text-ivory flex items-center gap-2.5">
            <Dice5 className="text-accent-light" /> Pull Tracker & Аналитика Удачи
          </h2>
          <p className="text-gray-400 mt-1 text-sm">
            История круток, статистика 50/50, цветовая лента 5★ пити и автоматический расчёт созвездий S0–S6
          </p>
        </div>
        <button
          onClick={() => setHelpOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-glass border border-glass-border text-xs font-semibold text-gray-300 hover:text-ivory hover:border-accent/40 focus-ring"
        >
          <HelpCircle size={15} className="text-accent-light" />
          <span>Как достать URL</span>
        </button>
      </div>

      {error && (
        <p className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
        </p>
      )}
      {importDebug && (
        <pre className="px-4 py-3 rounded-xl bg-bg-secondary border border-glass-border text-[11px] text-gray-400 overflow-x-auto max-h-64 overflow-y-auto">
          {importDebug}
        </pre>
      )}
      {importResult && (
        <p className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
          Импортировано: <b>{importResult.imported}</b> круток
          {Object.entries(importResult.perBanner).map(([b, n]) => (
            <span key={b} className="ml-2 text-xs text-emerald-400">
              ({bannerName(b)}: {n})
            </span>
          ))}
        </p>
      )}

      {/* Панель импорта */}
      <div className="glass-panel p-5">
        <h3 className="text-base font-bold text-ivory mb-3 flex items-center gap-2">
          <Link2 size={17} className="text-accent-light" /> Импорт истории Convene из игры
        </h3>
        <div className="flex gap-2 flex-wrap">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Вставь URL истории круток (https://aki-gm-resources-oversea.aki-game.net/aki/gacha/index.html#/record?...)"
            className="flex-1 min-w-[260px] bg-bg-secondary border border-glass-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-ivory placeholder-gray-500 focus-ring"
          />
          <button
            onClick={doImport}
            disabled={importing || !url.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent-light text-bg text-sm font-extrabold disabled:opacity-40 hover:shadow-glow transition-all focus-ring flex items-center gap-2"
          >
            {importing && <RefreshCw size={14} className="animate-spin" />}
            {importing ? 'Импорт...' : 'Импортировать'}
          </button>
          <button
            onClick={doReset}
            className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm hover:bg-red-500/20 focus-ring flex items-center gap-1.5"
            title="Удалить всю историю"
          >
            <Trash2 size={14} /> Сброс
          </button>
        </div>
      </div>

      {luckAnalytics && <PullAnalyticsPanel luckAnalytics={luckAnalytics} bannerName={bannerName} />}

      {/* Карточки баннеров */}
      {loading ? (
        <div className="glass-panel p-8 text-center text-gray-500">Загрузка...</div>
      ) : (
        <BannerStats data={data} bannerName={bannerName} />
      )}

      {/* Полный журнал круток с иконками оружия и портретами персонажей */}
      {data && data.pulls.length > 0 && (
        <div className="glass-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-ivory flex items-center gap-2">
              <Star size={18} className="text-accent-light" /> Журнал круток ({filteredPulls.length})
            </h3>

            {/* Фильтры по редкости и баннеру */}
            <div className="flex flex-wrap items-center gap-2">
              <Filter size={14} className="text-gray-400" />
              {(['all', 5, 4] as const).map((r) => (
                <button
                  key={String(r)}
                  type="button"
                  onClick={() => setRarityFilter(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                    rarityFilter === r
                      ? 'bg-accent/20 border-accent text-accent-light'
                      : 'bg-white/[0.04] border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {r === 'all' ? 'Все' : `${r}★`}
                </button>
              ))}

              <select
                value={bannerFilter}
                onChange={(e) => setBannerFilter(e.target.value)}
                className="bg-bg-secondary border border-glass-border rounded-lg px-2.5 py-1 text-xs text-ivory focus-ring"
              >
                <option value="all">Все баннеры</option>
                {(data.banners ?? []).map((b) => (
                  <option key={b.id} value={b.id}>
                    {bannerName(b.id)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredPulls.slice(0, 150).map((p) => {
              const c = matchCharacter(p.name);
              const w = !c ? matchWeapon(p.name, p.bannerId, p.rarity) : undefined;
              return (
                <div
                  key={p.id}
                  className={`grid grid-cols-[auto_1fr_auto] sm:flex items-center gap-x-2 gap-y-1 py-2 px-3 rounded-xl border transition-colors ${
                    p.rarity === 5
                      ? 'bg-amber-500/10 border-amber-400/30'
                      : p.rarity === 4
                      ? 'bg-purple-500/10 border-purple-400/20'
                      : 'bg-white/[0.02] border-transparent hover:bg-glass-hover'
                  }`}
                >
                  <PullItemThumb bannerId={p.bannerId} name={p.name} rarity={p.rarity} size="sm" />

                  <span className="text-xs text-gray-400 font-mono sm:w-11 shrink-0">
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
                        className="text-sm font-bold text-ivory hover:text-accent-light truncate block"
                      >
                        {p.name}
                      </Link>
                    ) : (
                      <span className="text-sm font-medium text-ivory truncate block">
                        {p.name}
                      </span>
                    )}
                    <span className="text-[10px] text-gray-500">
                      {c ? `Резонатор · ${c.element}` : w ? `Оружие · ${w.label}` : 'Предмет'}
                    </span>
                  </div>

                  <span className="text-xs text-gray-400 shrink-0 hidden sm:inline">
                    {bannerName(p.bannerId)}
                  </span>
                  <span className="text-xs text-gray-500 shrink-0 tabular-nums">
                    {new Date(p.time).toLocaleDateString('ru-RU')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
              className="mt-5 w-full py-2.5 rounded-xl bg-glass border border-glass-border text-ivory text-sm hover:border-accent/40 focus-ring"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
};