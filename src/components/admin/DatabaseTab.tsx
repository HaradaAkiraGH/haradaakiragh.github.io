import { Database, Download, CloudUpload } from 'lucide-react';
import { getCustomCharacters, getLocalCharOverrides } from '../../utils/adminStorage';
import type { TilesModel } from '../../hooks/admin/useAdminTiles';
import type { EditorModel } from '../../hooks/admin/useCharacterEditor';
import type { BestiaryModel } from '../../hooks/admin/useAdminBestiary';
import type { CmsModel } from '../../hooks/admin/useAdminCms';

type Props = {
  busy: boolean;
  homeTiles: TilesModel['homeTiles'];
  serverEdits: EditorModel['serverEdits'];
  newsList: CmsModel['newsList'];
  guidesList: CmsModel['guidesList'];
  handleSync163Materials: BestiaryModel['handleSync163Materials'];
};

export function DatabaseTab({ busy, homeTiles, serverEdits, newsList, guidesList, handleSync163Materials }: Props) {
  const exportFullBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      homeTiles,
      customCharacters: getCustomCharacters(),
      charOverrides: getLocalCharOverrides(),
      serverEdits,
      news: newsList,
      guides: guidesList,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stellar-wiki-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-panel p-6 sm:p-8 space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-black text-white flex items-center gap-2">
          <Database size={20} className="text-accent-light" />
          <span>Резервное копирование и синхронизация базы</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Скачай полный JSON-слепок всех созданных персонажей, плиток Главной, билдов, новостей и гайдов или синхронизируй базу с облаком Supabase
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={exportFullBackupJson}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs sm:text-sm font-black shadow-lg cursor-pointer hover:brightness-105"
        >
          <Download size={16} />
          <span>Скачать полный JSON-бэкап админки</span>
        </button>

        <button
          type="button"
          onClick={handleSync163Materials}
          disabled={busy}
          className="flex items-center gap-2 px-5 py-3 rounded-xl liquid-pill text-xs sm:text-sm font-bold text-ivory cursor-pointer disabled:opacity-50"
        >
          <CloudUpload size={16} className="text-accent-light" />
          <span>Синхронизировать все 163 материала с Supabase</span>
        </button>
      </div>
    </div>
  );
}
