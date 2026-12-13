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
import { apiGetCharacterOverrides } from '../utils/api';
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
    title: 'Root-Терминал Администратора — Stellar Wiki',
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
    setTimeout(() => setStatusMsg(null), 5000);
  };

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
    apiGetCharacterOverrides()
      .then((r: any) => {
        const map: Record<string, Record<string, unknown>> = {};
        if (Array.isArray(r?.overrides)) {
          for (const item of r.overrides) {
            const cid = item.characterId || item.character_id || item.id;
            if (cid) map[cid] = item.data || item.patch || item;
          }
        } else if (r?.edits) {
          Object.assign(map, r.edits);
        }
        setServerEdits(map);
        syncAdminContentToRuntime(map);
        setHomeTilesState(getHomeTiles());
        refreshCatalog();
      })
      .catch(() => {});
  }, [setServerEdits, setHomeTilesState, refreshCatalog]);

  return (
    <div className="space-y-6 pb-12 w-full animate-fade-in">
      <style>{`
        main > div {
          max-width: 1540px !important;
        }
      `}</style>

      {/* Скрытый инпут для загрузки картинки плитки Главной */}
      <input
        ref={tileFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadHomeTileImage}
        className="hidden"
      />

      {/* ==================== ШАПКА КОМАНДНОГО ЦЕНТРА АДМИНА ==================== */}
      <div className="glass-panel relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-pill text-amber-300 text-[11px] font-black uppercase tracking-widest mb-2.5">
              <ShieldCheck size={14} />
              <span>SOLARIS-3 ROOT TERMINAL · LIQUID GLASS EDITION</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Панель управления Stellar Wiki
            </h1>
            <p className="text-gray-300 text-sm mt-1">
              Редактор плиток Главной страницы, 3 форматов артов с перемещением, меты T0–T3, Эхо, оружия и команд
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl liquid-pill text-center min-w-[115px]">
              <span className="text-[10px] font-bold uppercase text-gray-300 block">
                Плиток Главной
              </span>
              <strong className="text-2xl font-black text-amber-300 tabular-nums mt-0.5 block">
                {homeTiles.length}
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl liquid-pill text-center min-w-[115px]">
              <span className="text-[10px] font-bold uppercase text-gray-300 block">
                Резонаторов
              </span>
              <strong className="text-2xl font-black text-white tabular-nums mt-0.5 block">
                {CHARACTERS.length}
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl liquid-pill text-center min-w-[115px]">
              <span className="text-[10px] font-bold uppercase text-gray-300 block">
                Правок героев
              </span>
              <strong className="text-2xl font-black text-purple-300 tabular-nums mt-0.5 block">
                {
                  new Set([
                    ...Object.keys(localOverridesMap),
                    ...Object.keys(serverEdits),
                  ]).size
                }
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl liquid-pill text-center min-w-[115px]">
              <span className="text-[10px] font-bold uppercase text-gray-300 block">
                В Бестиарии
              </span>
              <strong className="text-2xl font-black text-emerald-300 tabular-nums mt-0.5 block">
                {allBestiaryMerged.length}
              </strong>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/[0.1]">
          {(
            [
              { id: 'home-tiles', label: 'Главная (Плитки)', icon: LayoutGrid },
              { id: 'edit-char', label: 'Конструктор героев (61+)', icon: Sliders },
              { id: 'create-char', label: '+ Создать персонажа', icon: UserPlus },
              { id: 'bestiary', label: 'Бестиарий (163+)', icon: Archive },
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
                onClick={() => setMainTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] shadow-lg'
                    : 'liquid-pill text-gray-200 hover:text-white'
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
          handleSync163Materials={bestiary.handleSync163Materials}
        />
      )}
    </div>
  );
};
