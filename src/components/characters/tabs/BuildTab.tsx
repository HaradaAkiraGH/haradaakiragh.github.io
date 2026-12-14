import { BuildSharer } from '../BuildSharer';
import { Swords, Layers, CheckCircle2, AlertTriangle } from 'lucide-react';
import { BuildStats, type BuildProps } from './BuildStats';

export function BuildTab({ character, previewLevel, setPreviewLevel }: BuildProps) {
  const charAny = character as any;

  // Наборы Эхо
  const echoSetsList: any[] = Array.isArray(charAny.echoSets)
    ? charAny.echoSets
    : [];

  // Оружие с редактируемым % пользы
  const weaponsList: any[] = Array.isArray(charAny.weapons)
    ? charAny.weapons
    : [];

  return (
    <div className="space-y-4 animate-fade-in">
      <BuildStats character={character} previewLevel={previewLevel} setPreviewLevel={setPreviewLevel} />

      {/* БЛОК 2: ЛУЧШИЕ НАБОРЫ ЭХО (Схема Cost, Мейн-статы, Приоритет саб-статов) */}
      <div className="spec-panel space-y-5">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Layers size={20} className="text-accent-light" />
            <span>Наборы Эхо</span>
          </h2>
          <p className="text-xs text-gray-300 mt-0.5">
            {echoSetsList.length ? 'Схема Cost, основные и дополнительные характеристики' : 'Нет данных'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {echoSetsList.map((es: any, idx: number) => {
            const costLayout = es.costLayout || es.distribution || charAny.echoCostLayout || '4-3-3-1-1';
            const cost4Main = es.cost4Main || 'Crit Rate / Crit DMG';
            const cost3Main = es.cost3Main || `${character.element} DMG% / ATK%`;
            const cost1Main = es.cost1Main || 'ATK%';
            const substats = es.substats ?? es.subStats;
            const substatPrio =
              es.substatsPriority ||
              (Array.isArray(substats) && substats.length
                ? substats.join(' > ')
                : 'Crit Rate = Crit DMG > ATK% > Energy Regen');

            return (
              <div
                key={idx}
                className="guide-item space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-glass text-ivory text-xs font-black">
                        #{idx + 1}
                      </span>
                      <h3 className="text-base font-black text-white">{es.name}</h3>
                    </div>
                    <span className="mechanic">
                      Схема Cost: {costLayout}
                    </span>
                  </div>

                  {es.cost4 && (
                    <div className="text-xs text-gray-300">
                      <span className="text-gray-300 font-bold">Главное Эхо (Cost 4): </span>
                      <span className="font-extrabold text-accent-light">{es.cost4}</span>
                    </div>
                  )}

                  {(es.description || es.effect) && (
                    <p className="text-xs text-gray-300 leading-relaxed bg-white/[0.03] p-3 rounded-xl border border-white/[0.06]">
                      {es.description || es.effect}
                    </p>
                  )}
                </div>

                {/* Мейн-статы по Cost 4 / Cost 3 / Cost 1 */}
                <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
                  <div className="echo-layout">
                    {[[4, cost4Main], [3, cost3Main], [1, cost1Main]].map(([cost, stat]) => (
                      <div key={cost}>
                        <span>Cost {cost}</span>
                        <strong>{stat}</strong>
                      </div>
                    ))}
                  </div>

                  {/* Приоритет саб-статов */}
                  <div className="p-3 rounded-xl bg-bg/60 border border-white/[0.07]">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-300 block">
                      Приоритет саб-статов:
                    </span>
                    <span className="text-xs font-extrabold text-accent-light mt-1 block">
                      {substatPrio}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* БЛОК 3: РЕКОМЕНДУЕМОЕ ОРУЖИЕ С РЕДАКТИРУЕМЫМ % ПОЛЬЗЫ (Задача 5) */}
      <div className="spec-panel space-y-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Swords size={20} className="text-accent-light" />
            <span>Рейтинг оружия</span>
          </h2>
          <p className="text-xs text-gray-300 mt-0.5">
            {weaponsList.length
              ? 'Эффективность относительно лучшей сборки'
              : 'Нет данных'}
          </p>
        </div>

        <div className="space-y-3">
          {weaponsList.map((w: any, idx: number) => {
            const percent =
              typeof w.percent === 'number' && !Number.isNaN(w.percent)
                ? w.percent
                : typeof w.rating === 'number' ? w.rating : null;

            return (
              <div
                key={idx}
                className="guide-item space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        idx === 0 || w.isBest
                          ? 'bg-ivory text-bg'
                          : 'bg-white/10 text-gray-300'
                      }`}
                    >
                      #{w.rank ?? idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-white">
                        {w.name}
                      </h3>
                      {w.stat && (
                        <span className="text-xs text-accent-light font-semibold">
                          {w.stat}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {w.note && (
                      <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-[11px] font-bold text-gray-300">
                        {w.note}
                      </span>
                    )}
                    {percent != null && <span className="mechanic shrink-0">{percent}%</span>}
                  </div>
                </div>

                {percent != null && (
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
                      className={`h-full rounded-full ${percent >= 98 ? 'bg-ivory' : 'bg-rim/80'}`} />
                  </div>
                )}

                {w.passive && (
                  <p className="text-xs text-gray-300 leading-relaxed pt-1">
                    {w.passive}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <BuildSharer key={character.id} character={character} />

      {Boolean(character.strengths?.length || character.weaknesses?.length) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { label: 'Сильные стороны', items: character.strengths, Icon: CheckCircle2 },
            { label: 'Слабые стороны', items: character.weaknesses, Icon: AlertTriangle },
          ].map(({ label, items, Icon }) => items?.length ? (
            <section className="spec-panel space-y-3" key={label}>
              <h3 className="flex items-center gap-2 font-bold"><Icon size={16} className="text-rim" />{label}</h3>
              <ul className="list-inside list-disc space-y-2 text-sm text-gray-200">
                {items.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </section>
          ) : null)}
        </div>
      )}
    </div>
  );
}
