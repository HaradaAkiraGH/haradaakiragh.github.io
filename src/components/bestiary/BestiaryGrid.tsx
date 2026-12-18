import { Archive } from 'lucide-react';
import type { BestiaryEntry } from '../../utils/api';
import type { useBestiaryCatalog } from '../../hooks/useBestiaryCatalog';
import { BestiaryItemIcon } from './BestiaryItemIcon';
import { CATEGORY_META } from './categoryMeta';

type Props = Pick<ReturnType<typeof useBestiaryCatalog>,
  'activeCategory' | 'search' | 'shelves' | 'filteredEntries' | 'selectCategory'
> & { setDetail: (entry: BestiaryEntry) => void };

export function BestiaryGrid({ activeCategory, search, shelves, filteredEntries, selectCategory, setDetail }: Props) {
  return activeCategory === null && search.trim().length === 0 ? (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {shelves.map((sh) => {
        const meta = CATEGORY_META.get(sh.category) ?? {
          subtitle: `Все предметы раздела «${sh.category}»`,
          bannerGrad: 'from-accent/25 via-[#171412] to-[#0a0b10]',
          borderGlow: 'hover:border-accent/50',
          accentText: 'text-accent-light',
          icon: Archive,
        };
        const Icon = meta.icon;

        return (
          <button
            key={sh.category}
            type="button"
            onClick={() => selectCategory(sh.category)}
            className="glass-panel-hover group relative overflow-hidden text-left focus-ring"
          >
            <div className="relative h-56 sm:h-64 w-full overflow-hidden">
              <div aria-hidden="true" className={`absolute inset-0 overflow-hidden bg-gradient-to-br ${meta.bannerGrad} ${meta.accentText}`}>
                <div className="absolute -right-6 -top-20 grid aspect-square w-[min(85%,330px)] place-items-center rounded-full border border-current/20 opacity-60 transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none">
                  <div className="absolute inset-[8%] rounded-full border border-dashed border-current/35" />
                  <div className="absolute inset-[19%] rotate-45 rounded-3xl border border-current/25 bg-current/5" />
                  <Icon className="size-[40%] opacity-70" strokeWidth={0.75} />
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-transparent" />

              <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs font-extrabold ${meta.accentText}`}
                >
                  <Icon size={15} />
                  <span>Раздел архива</span>
                </span>

                <span className="px-3 py-1 rounded-xl bg-black/70 border border-white/15 text-xs font-black text-white tabular-nums">
                  {sh.count || '…'} предм.
                </span>
              </div>

              <div className="absolute bottom-4 right-5 hidden sm:flex items-center -space-x-2">
                {sh.samples.map((samp) => (
                  <div
                    key={samp.id}
                    className="w-12 h-12 rounded-2xl bg-[#0e1018]/95 border border-white/20 overflow-hidden shadow-xl flex items-center justify-center group-hover:translate-y-[-2px] transition-transform"
                  >
                    {samp.image ? (
                      <img
                        src={samp.image}
                        alt=""
                        className="w-full h-full object-cover scale-110"
                        draggable={false}
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-accent-light">
                        {samp.name.slice(0, 2)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="absolute bottom-4 left-5 right-5 sm:right-48">
                <h2 className="text-2xl sm:text-3xl font-black text-white group-hover:text-accent-light transition-colors">
                  {sh.category}
                </h2>
                <p className="text-xs text-gray-300 mt-1 line-clamp-2 leading-relaxed">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-bg-secondary/90 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                {sh.fives > 0 && (
                  <span className="text-amber-300 font-bold">5★: {sh.fives}</span>
                )}
                {sh.fours > 0 && (
                  <span className="text-purple-300 font-bold">4★: {sh.fours}</span>
                )}
                <span className="text-gray-400">Всего записей: {sh.count || '…'}</span>
              </div>
              <span className="font-semibold text-[#e0b892] group-hover:translate-x-1 transition-transform">
                Открыть полку →
              </span>
            </div>
          </button>
        );
      })}
    </div>
  ) : (
    /* ==================== РЕЖИМ 2: СЕТКА ПРЕДМЕТОВ ==================== */
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5">
      {!filteredEntries.length && <p role="status" className="col-span-full rounded-2xl border border-white/10 p-6 text-sm text-gray-300">Ничего не найдено. Измените запрос или выберите другую редкость.</p>}
      {filteredEntries.map((e) => {
        const subcat = e.props?.['Подкатегория'] || e.category;
        const usedBy = e.props?.['Персонажи'] || e.props?.['Источник'] || '';

        return (
          <button
            key={`${e.category}-${e.id}`}
            type="button"
            onClick={() => setDetail(e)}
            className="group catalog-item p-4 text-left flex items-start gap-3.5 motion-safe:hover:-translate-y-0.5 transition-transform focus-ring"
          >
            <BestiaryItemIcon entry={e} size="md" />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#e0b892] truncate">
                  {subcat}
                </span>
                {e.rarity !== null && (
                  <span className="text-amber-300 text-[11px] font-black shrink-0">
                    {'★'.repeat(e.rarity)}
                  </span>
                )}
              </div>

              <h3 className="font-bold text-sm text-ivory line-clamp-2 mt-0.5">
                {e.name}
              </h3>

              <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                {e.description}
              </p>

              {usedBy && (
                <p className="text-[11px] text-gray-300/90 font-medium truncate mt-2 pt-1.5 border-t border-white/[0.06]">
                  <span className="text-gray-500">Инфо: </span>
                  {usedBy}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
