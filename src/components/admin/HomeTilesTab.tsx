import {
  Save,
  RotateCcw,
  Trash2,
  Plus,
  Upload,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  ArrowUpRight,
} from 'lucide-react';
import { inputCls, labelCls } from './editorOptions';
import type { TilesModel } from '../../hooks/admin/useAdminTiles';

export function HomeTilesTab({
  homeTiles,
  tileFileInputRef,
  setUploadingTileIdx,
  handleAddHomeTile,
  handleUpdateHomeTile,
  handleMoveHomeTile,
  handleDeleteHomeTile,
  handleSaveAllHomeTiles,
  handleResetAllHomeTiles,
  busy,
}: TilesModel & { busy: boolean }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-panel p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.1]">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
              <LayoutGrid size={22} className="text-accent-light" />
              <span>Горизонтальные плитки на Главной странице ({homeTiles.length})</span>
            </h2>
            <p className="text-xs text-gray-300 mt-1">
              Добавляй новые панельки, меняй заголовки, описания, ссылки и картинки. Картинка занимает правую половину плитки и плавно растворяется влево.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleAddHomeTile}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl liquid-pill text-xs font-extrabold text-amber-200 hover:text-white cursor-pointer"
            >
              <Plus size={15} />
              <span>Добавить панельку</span>
            </button>

            <button
              type="button"
              onClick={handleResetAllHomeTiles}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-bold text-rose-200 cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Сбросить</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAllHomeTiles}
              disabled={busy}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs sm:text-sm font-black shadow-lg hover:brightness-105 cursor-pointer disabled:opacity-50"
            >
              <Save size={16} />
              <span>{busy ? 'Сохранение...' : 'Сохранить плитки Главной'}</span>
            </button>
          </div>
        </div>

        {/* Список всех редактируемых плиток с живым превью */}
        <div className="space-y-6">
          {homeTiles.map((tile, idx) => {
            const posX = tile.imagePosX ?? 50;
            const posY = tile.imagePosY ?? 30;
            const scale = tile.imageScale ?? 105;

            return (
              <div
                key={tile.id}
                className="p-5 rounded-3xl bg-black/40 border border-white/12 grid grid-cols-1 xl:grid-cols-[1fr,480px] gap-6 items-center"
              >
                {/* Левая часть: поля редактирования плитки */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-amber-400 text-[#09090b] text-xs font-black">
                        Плитка #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMoveHomeTile(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-gray-200 disabled:opacity-30 cursor-pointer"
                        title="Переместить выше"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveHomeTile(idx, 1)}
                        disabled={idx === homeTiles.length - 1}
                        className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-gray-200 disabled:opacity-30 cursor-pointer"
                        title="Переместить ниже"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteHomeTile(idx)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 size={14} />
                      <span>Удалить</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className={labelCls}>Заголовок плитки</span>
                      <input
                        type="text"
                        value={tile.title}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, { title: e.target.value })
                        }
                        placeholder="Каталог Резонаторов"
                        className={inputCls}
                      />
                    </label>

                    <label className="block">
                      <span className={labelCls}>Верхний бейдж</span>
                      <input
                        type="text"
                        value={tile.badge}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, { badge: e.target.value })
                        }
                        placeholder="БАЗА ГЕРОЕВ"
                        className={inputCls}
                      />
                    </label>

                    <label className="block">
                      <span className={labelCls}>Ссылка при клике (URL)</span>
                      <input
                        type="text"
                        value={tile.path}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, { path: e.target.value })
                        }
                        placeholder="/characters или /bestiary"
                        className={`${inputCls} font-mono`}
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className={labelCls}>Описание внутри плитки</span>
                    <textarea
                      rows={2}
                      value={tile.description}
                      onChange={(e) =>
                        handleUpdateHomeTile(idx, {
                          description: e.target.value,
                        })
                      }
                      placeholder="Подробное описание раздела..."
                      className={inputCls}
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto] gap-2.5 items-end">
                    <label className="block">
                      <span className={labelCls}>
                        Картинка плитки (занимает 50% справа и плавно исчезает влево)
                      </span>
                      <input
                        type="text"
                        value={tile.image}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, { image: e.target.value })
                        }
                        placeholder="Вставь ссылку https://... или /images/... либо загрузи файл"
                        className={inputCls}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setUploadingTileIdx(idx);
                        tileFileInputRef.current?.click();
                      }}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-black shrink-0 cursor-pointer"
                    >
                      <Upload size={14} />
                      <span>Загрузить с ПК</span>
                    </button>
                  </div>

                  {/* Ползунки ракурса картинки в плитке */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-2xl bg-[#090b12]/80 border border-white/[0.06] text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 shrink-0">Сдвиг X:</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={posX}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, {
                            imagePosX: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#caa07d] cursor-pointer"
                      />
                      <span className="font-mono text-ivory w-8 text-right">
                        {posX}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 shrink-0">Сдвиг Y:</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={posY}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, {
                            imagePosY: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#caa07d] cursor-pointer"
                      />
                      <span className="font-mono text-ivory w-8 text-right">
                        {posY}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 shrink-0">Зум:</span>
                      <input
                        type="range"
                        min={80}
                        max={180}
                        value={scale}
                        onChange={(e) =>
                          handleUpdateHomeTile(idx, {
                            imageScale: Number(e.target.value),
                          })
                        }
                        className="flex-1 accent-[#caa07d] cursor-pointer"
                      />
                      <span className="font-mono text-amber-300 w-9 text-right">
                        {scale}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Правая часть: ЖИВОЕ ПРЕВЬЮ ПЛИТКИ (1 в 1 как на Главной странице) */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
                    Живое превью плитки (Liquid Glass + растворение влево):
                  </span>
                  <div className="glass-panel-hover relative overflow-hidden min-h-[195px] p-6 flex flex-col justify-between">
                    {tile.image && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute inset-y-0 right-0 w-1/2 overflow-hidden tile-image-fade-left"
                      >
                        <img
                          src={tile.image}
                          alt=""
                          draggable={false}
                          style={{
                            objectPosition: `${posX}% ${posY}%`,
                            transformOrigin: `${posX}% ${posY}%`,
                            transform: `scale(${scale / 100})`,
                          }}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c14] via-transparent to-transparent opacity-65" />
                      </div>
                    )}

                    <div className="relative z-10 max-w-[60%] space-y-2">
                      {tile.badge && (
                        <span className="inline-block px-3 py-1 rounded-full liquid-pill text-[10px] font-black uppercase tracking-[0.18em] text-accent-light">
                          {tile.badge}
                        </span>
                      )}
                      <h3 className="text-xl font-black text-white leading-snug">
                        {tile.title}
                      </h3>
                      <p className="text-xs text-gray-300 leading-relaxed line-clamp-3">
                        {tile.description}
                      </p>
                    </div>

                    <div className="relative z-10 pt-3 flex items-center gap-1.5 text-xs font-extrabold text-accent-light">
                      <span>Открыть раздел</span>
                      <ArrowUpRight size={14} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
