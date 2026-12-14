import { Trash2, Plus, CloudUpload } from 'lucide-react';
import { apiDeleteBestiary } from '../../utils/api';
import { inputCls, labelCls } from './editorOptions';
import type { BestiaryModel } from '../../hooks/admin/useAdminBestiary';

export function BestiaryTab({
  token,
  allBestiaryMerged,
  counts,
  setBestiaryEntries,
  bestiarySearch,
  setBestiarySearch,
  newBestiaryItem,
  setNewBestiaryItem,
  handleAddBestiaryEntry,
  handleSyncBuiltinMaterials,
  busy,
}: BestiaryModel & { busy: boolean }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px,1fr] gap-6 items-start">
      <div className="glass-panel p-6 space-y-4 animate-fade-in">
        <h3 className="text-base font-black text-white flex items-center gap-2">
          <Plus size={17} className="text-accent-light" />
          <span>Быстрое добавление в Бестиарий</span>
        </h3>

        <label className="block">
          <span className={labelCls}>Категория</span>
          <select
            value={newBestiaryItem.category}
            onChange={(e) =>
              setNewBestiaryItem({ ...newBestiaryItem, category: e.target.value })
            }
            className={inputCls}
          >
            <option value="Материалы">Материалы</option>
            <option value="Оружие">Оружие</option>
            <option value="Эхо">Эхо</option>
            <option value="Враги">Враги</option>
          </select>
        </label>

        <label className="block">
          <span className={labelCls}>Название</span>
          <input
            value={newBestiaryItem.name}
            onChange={(e) =>
              setNewBestiaryItem({ ...newBestiaryItem, name: e.target.value })
            }
            placeholder="Например: Blazing Brilliance"
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className={labelCls}>Редкость</span>
          <select
            value={newBestiaryItem.rarity}
            onChange={(e) =>
              setNewBestiaryItem({
                ...newBestiaryItem,
                rarity: Number(e.target.value),
              })
            }
            className={inputCls}
          >
            <option value={5}>5★ (Золотой)</option>
            <option value={4}>4★ (Фиолетовый)</option>
            <option value={3}>3★ (Синий)</option>
            <option value={2}>2★ (Зелёный)</option>
          </select>
        </label>

        <label className="block">
          <span className={labelCls}>Ссылка на иконку / картинку</span>
          <input
            value={newBestiaryItem.image}
            onChange={(e) =>
              setNewBestiaryItem({ ...newBestiaryItem, image: e.target.value })
            }
            placeholder="https://..."
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className={labelCls}>Источник добычи</span>
          <input
            value={newBestiaryItem.source}
            onChange={(e) =>
              setNewBestiaryItem({ ...newBestiaryItem, source: e.target.value })
            }
            placeholder="Ивентовый баннер / Босс"
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className={labelCls}>Описание</span>
          <textarea
            rows={3}
            value={newBestiaryItem.description}
            onChange={(e) =>
              setNewBestiaryItem({
                ...newBestiaryItem,
                description: e.target.value,
              })
            }
            className={inputCls}
          />
        </label>

        <button
          type="button"
          onClick={handleAddBestiaryEntry}
          disabled={busy}
          className="ui-primary w-full text-xs cursor-pointer disabled:opacity-50"
        >
          Добавить в Бестиарий
        </button>

        <button
          type="button"
          onClick={handleSyncBuiltinMaterials}
          disabled={busy}
          className="ui-secondary w-full text-xs cursor-pointer disabled:opacity-50"
        >
          <CloudUpload size={15} className="text-[#e0b892]" />
          <span>
            {counts.pendingBuiltinCount > 0
              ? `Выгрузить базовые материалы (${counts.pendingBuiltinCount} из ${counts.builtinCount})`
              : `Базовые материалы в Supabase (${counts.builtinCount})`}
          </span>
        </button>
      </div>

      <div className="glass-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-black text-white">
            Все записи Бестиария ({allBestiaryMerged.length})
          </h3>
          <input
            type="text"
            value={bestiarySearch}
            onChange={(e) => setBestiarySearch(e.target.value)}
            placeholder="Быстрый фильтр по названию..."
            className="bg-[#090b12] border border-white/12 rounded-xl px-3.5 py-2 text-xs text-ivory w-64"
          />
        </div>

        <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
          {allBestiaryMerged
            .filter((x: any) =>
              x.name?.toLowerCase().includes(bestiarySearch.toLowerCase()),
            )
            .slice(0, 120)
            .map((item: any) => (
              <div
                key={`${item.category}-${item.id}`}
                className="p-3 rounded-xl bg-black/40 border border-white/[0.06] flex items-center justify-between gap-3 animate-fade-in"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#121520]"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-gray-400 truncate">
                      {item.category} · {item.rarity ?? 4}★
                    </p>
                  </div>
                </div>
                {item.id < 9000 && token && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiDeleteBestiary(token, item.id);
                      setBestiaryEntries((prev) =>
                        prev.filter((x) => x.id !== item.id),
                      );
                    }}
                    className="p-2 text-gray-500 hover:text-rose-400 shrink-0 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
