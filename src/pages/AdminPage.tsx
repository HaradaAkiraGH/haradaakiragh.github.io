import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Sliders,
  Archive,
  Newspaper,
  Database,
  CheckCircle2,
  AlertCircle,
  X,
  LayoutGrid,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { useAuth } from '../hooks/useAuth';
import { loadCharacterOverrides } from '../data/overrides';
import { syncAdminContentToRuntime, getHomeTiles } from '../utils/adminStorage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useAdminTiles } from '../hooks/admin/useAdminTiles';
import { useCharacterCreation } from '../hooks/admin/useCharacterCreation';
import { useCharacterEditor } from '../hooks/admin/useCharacterEditor';
import { useAdminBestiary } from '../hooks/admin/useAdminBestiary';
import { useAdminCms } from '../hooks/admin/useAdminCms';
import { HomeTilesTab } from '../components/admin/HomeTilesTab';
import { CreateCharacterTab } from '../components/admin/CreateCharacterTab';
import { BestiaryTab } from '../components/admin/BestiaryTab';
import { CmsTab } from '../components/admin/CmsTab';
import { DatabaseTab } from '../components/admin/DatabaseTab';
import { CharacterEditorTab } from '../components/admin/CharacterEditorTab';

export const AdminPage = () => {
  useDocumentMeta({
    title: 'Root-Терминал Администратора',
    description:
      'Панель управления Stellar Wiki: редактор плиток Главной страницы, позиционирование артов, мета T0–T3, оружие, Эхо и команды.',
  });

  const { token } = useAuth();

  const [mainTab, setMainTab] = useState<
    'home-tiles' | 'edit-char' | 'create-char' | 'bestiary' | 'cms' | 'database'
  >('home-tiles');

  const [statusMsg, setStatusMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });

  };

  useEffect(() => {
    if (!statusMsg || statusMsg.type === 'err') return;
    const timeout = window.setTimeout(() => setStatusMsg(null), 5000);
    return () => clearTimeout(timeout);
  }, [statusMsg]);

  // Хуки остаются смонтированными при смене вкладки, чтобы не терять черновики.
  const actions = { token, notify, setBusy };
  const tiles = useAdminTiles(actions);
  const editor = useCharacterEditor(actions);
  const creation = useCharacterCreation(actions, (id) => {
    editor.refreshCatalog();
    editor.setSelectedCharId(id);
  });
  const bestiary = useAdminBestiary(actions);
  const cms = useAdminCms(actions);

  const { tileFileInputRef, handleUploadHomeTileImage, homeTiles, setHomeTilesState } = tiles;
  const { serverEdits, localOverridesMap, refreshCatalog, setServerEdits } = editor;
  const { allBestiaryMerged } = bestiary;

  useEffect(() => {
    loadCharacterOverrides()
      .then(map => {
        setServerEdits(map);
        syncAdminContentToRuntime(map);
        setHomeTilesState(getHomeTiles());
        refreshCatalog();
      })
      .catch(() => {});
  }, [setServerEdits, setHomeTilesState, refreshCatalog]);

  return (
    <div className="space-y-6 pb-12 w-full animate-fade-in">
      {/* Скрытый инпут для загрузки картинки плитки Главной (hidden-атрибут исключает сдвиг space-y-6) */}
      <input
        ref={tileFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadHomeTileImage}
        hidden
      />

      {/* ==================== ШАПКА КОМАНДНОГО ЦЕНТРА АДМИНА ==================== */}
      <div className="glass-panel relative overflow-hidden p-6 sm:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0b892] mb-2">
              <ShieldCheck size={14} />
              <span>SOLARIS-3 ROOT TERMINAL · OBSIDIAN GLASS</span>
            </div>
            <h1 className="ui-title">
              Панель управления Stellar Wiki
            </h1>
            <p className="text-gray-300 text-sm mt-1">
              Редактор плиток Главной страницы, 3 форматов артов с перемещением, меты T0–T3, Эхо, оружия и команд
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl border border-glass-border bg-bg-secondary/90 text-center min-w-[115px]">
              <span className="ui-label uppercase block">
                Плиток Главной
              </span>
              <strong className="text-2xl font-bold text-ivory tabular-nums mt-0.5 block">
                {homeTiles.length}
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl border border-glass-border bg-bg-secondary/90 text-center min-w-[115px]">
              <span className="ui-label uppercase block">
                Резонаторов
              </span>
              <strong className="text-2xl font-bold text-ivory tabular-nums mt-0.5 block">
                {CHARACTERS.length}
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl border border-glass-border bg-bg-secondary/90 text-center min-w-[115px]">
              <span className="ui-label uppercase block">
                Правок героев
              </span>
              <strong className="text-2xl font-bold text-[#e0b892] tabular-nums mt-0.5 block">
                {
                  new Set([
                    ...Object.keys(localOverridesMap),
                    ...Object.keys(serverEdits),
                  ]).size
                }
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl border border-glass-border bg-bg-secondary/90 text-center min-w-[115px]">
              <span className="ui-label uppercase block">
                В Бестиарии
              </span>
              <strong className="text-2xl font-bold text-emerald-300 tabular-nums mt-0.5 block">
                {allBestiaryMerged.length}
              </strong>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/[0.1]">
          {(
            [
              { id: 'home-tiles', label: 'Главная (Плитки)', icon: LayoutGrid },
              { id: 'edit-char', label: `Конструктор героев (${CHARACTERS.length})`, icon: Sliders },
              { id: 'create-char', label: '+ Создать персонажа', icon: UserPlus },
              { id: 'bestiary', label: `Бестиарий (${allBestiaryMerged.length})`, icon: Archive },
              { id: 'cms', label: 'Новости и Гайды', icon: Newspaper },
              { id: 'database', label: 'База и Бэкап', icon: Database },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMainTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer focus-ring ${
                  active
                    ? 'bg-ivory text-bg'
                    : 'liquid-pill text-gray-300 hover:text-ivory'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {statusMsg && (
        <div
          role={statusMsg.type === 'ok' ? 'status' : 'alert'}
          className={`glass-panel px-5 py-3.5 flex items-center justify-between gap-3 border ${
            statusMsg.type === 'ok'
              ? 'border-emerald-400/50 text-emerald-200'
              : 'border-rose-400/50 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle size={18} className="text-rose-400 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
          <button
            type="button"
            aria-label="Закрыть сообщение"
            onClick={() => setStatusMsg(null)}
            className="text-gray-400 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {mainTab === 'home-tiles' && <HomeTilesTab {...tiles} busy={busy} />}
      {mainTab === 'create-char' && <CreateCharacterTab {...creation} busy={busy} />}
      {mainTab === 'edit-char' && <CharacterEditorTab {...editor} busy={busy} />}
      {mainTab === 'bestiary' && <BestiaryTab {...bestiary} busy={busy} />}
      {mainTab === 'cms' && <CmsTab {...cms} />}
      {mainTab === 'database' && (
        <DatabaseTab
          busy={busy}
          homeTiles={homeTiles}
          serverEdits={serverEdits}
          newsList={cms.newsList}
          guidesList={cms.guidesList}
          builtinCount={bestiary.counts.builtinCount}
          pendingBuiltinCount={bestiary.counts.pendingBuiltinCount}
          handleSyncBuiltinMaterials={bestiary.handleSyncBuiltinMaterials}
        />
      )}
    </div>
  );
};
