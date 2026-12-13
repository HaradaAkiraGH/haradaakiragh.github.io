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
          coverArt:
            'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=80',
        };
        const Icon = meta.icon;

        return (
          <button
            key={sh.category}
            type="button"
            onClick={() => selectCategory(sh.category)}
            className={`group relative rounded-3xl overflow-hidden border border-white/10 bg-[#0b0d14] text-left transition-all duration-300 hover:-translate-y-1 shadow-[0_20px_55px_rgba(0,0,0,0.75)] ${meta.borderGlow} focus-ring`}
          >
            <div className="relative h-56 sm:h-64 w-full overflow-hidden">
              <img
                src={meta.coverArt}
                alt={sh.category}
                className="w-full h-full object-cover object-center opacity-40 group-hover:scale-105 group-hover:opacity-55 transition-all duration-700"
                draggable={false}
              />
              <div
                className={`absolute inset-0 bg-gradient-to-br ${meta.bannerGrad} mix-blend-multiply`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/65 to-transparent" />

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

            <div className="px-5 py-3.5 bg-[#0e1018] border-t border-white/[0.06] flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                {sh.fives > 0 && (
                  <span className="text-amber-300 font-bold">5★: {sh.fives}</span>
                )}
                {sh.fours > 0 && (
                  <span className="text-purple-300 font-bold">4★: {sh.fours}</span>
                )}
                <span className="text-gray-400">Всего записей: {sh.count || '…'}</span>
              </div>
              <span className="font-extrabold text-accent-light group-hover:translate-x-1 transition-transform">
                Открыть полку →
              </span>
            </div>
          </button>
        );
      })}
    </div>
  ) : (
    /* ==================== РЕЖИМ 2: СЕТКА ПРЕДМЕТОВ ==================== */
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
      {filteredEntries.map((e) => {
        const subcat = e.props?.['Подкатегория'] || e.category;
        const usedBy = e.props?.['Персонажи'] || e.props?.['Источник'] || '';

        return (
          <button
            key={`${e.category}-${e.id}`}
            type="button"
            onClick={() => setDetail(e)}
            className="group catalog-item p-4 text-left flex items-start gap-3.5 focus-ring"
          >
            <BestiaryItemIcon entry={e} size="md" />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent-light truncate">
                  {subcat}
                </span>
                {e.rarity !== null && (
                  <span className="text-amber-300 text-[11px] font-black shrink-0">
                    {'★'.repeat(e.rarity)}
                  </span>
                )}
              </div>

              <h3 className="font-extrabold text-sm text-white group-hover:text-accent-light transition-colors line-clamp-1 mt-0.5">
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
