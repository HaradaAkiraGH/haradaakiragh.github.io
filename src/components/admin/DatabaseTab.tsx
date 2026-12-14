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
  builtinCount: number;
  pendingBuiltinCount: number;
  handleSyncBuiltinMaterials: BestiaryModel['handleSyncBuiltinMaterials'];
};

export function DatabaseTab({
  busy,
  homeTiles,
  serverEdits,
  newsList,
  guidesList,
  builtinCount,
  pendingBuiltinCount,
  handleSyncBuiltinMaterials,
}: Props) {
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
        <h2 className="text-xl font-bold text-ivory flex items-center gap-2">
          <Database size={20} className="text-[#e0b892]" />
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
          className="ui-primary text-xs sm:text-sm cursor-pointer"
        >
          <Download size={16} />
          <span>Скачать полный JSON-бэкап админки</span>
        </button>

        <button
          type="button"
          onClick={handleSyncBuiltinMaterials}
          disabled={busy}
          className="ui-secondary text-xs sm:text-sm cursor-pointer disabled:opacity-50"
        >
          <CloudUpload size={16} className="text-[#e0b892]" />
          <span>
            {pendingBuiltinCount > 0
              ? `Синхронизировать базовые материалы (${pendingBuiltinCount} из ${builtinCount})`
              : `Базовые материалы в Supabase (${builtinCount})`}
          </span>
        </button>
      </div>
    </div>
  );
}
