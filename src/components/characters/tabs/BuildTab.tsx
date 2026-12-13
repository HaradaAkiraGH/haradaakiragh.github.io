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
    <div className="space-y-6 animate-fade-in">
      <BuildStats character={character} previewLevel={previewLevel} setPreviewLevel={setPreviewLevel} />

      {/* БЛОК 2: ЛУЧШИЕ НАБОРЫ ЭХО (Схема Cost, Мейн-статы, Приоритет саб-статов) */}
      <div className="glass-panel p-6 space-y-5">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Layers size={20} className="text-accent-light" />
            <span>Лучшие наборы Эхо и Характеристики слотов</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Оптимальные сонатные сеты, схема Cost, главные статы и приоритет саб-статов
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {echoSetsList.map((es: any, idx: number) => {
            const costLayout = es.costLayout || charAny.echoCostLayout || '4-3-3-1-1';
            const cost4Main = es.cost4Main || 'Crit Rate / Crit DMG';
            const cost3Main = es.cost3Main || `${character.element} DMG% / ATK%`;
            const cost1Main = es.cost1Main || 'ATK%';
            const substatPrio =
              es.substatsPriority ||
              (Array.isArray(es.substats) && es.substats.length > 0
                ? es.substats.join(' > ')
                : 'Crit Rate = Crit DMG > ATK% > Energy Regen');

            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#090a10]/90 border border-white/10 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-accent/20 text-accent-light text-xs font-black">
                        #{idx + 1}
                      </span>
                      <h3 className="text-base font-black text-white">{es.name}</h3>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold">
                      Схема Cost: {costLayout}
                    </span>
                  </div>

                  {es.cost4 && (
                    <div className="text-xs text-gray-300">
                      <span className="text-gray-500 font-bold">Главное Эхо (Cost 4): </span>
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
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.07]">
                      <span className="text-[10px] font-bold uppercase text-amber-300 block">
                        Cost 4 (Мейн)
                      </span>
                      <span className="font-extrabold text-white mt-0.5 block">
                        {cost4Main}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.07]">
                      <span className="text-[10px] font-bold uppercase text-purple-300 block">
                        Cost 3 (Мейн)
                      </span>
                      <span className="font-extrabold text-white mt-0.5 block">
                        {cost3Main}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.07]">
                      <span className="text-[10px] font-bold uppercase text-cyan-300 block">
                        Cost 1 (Мейн)
                      </span>
                      <span className="font-extrabold text-white mt-0.5 block">
                        {cost1Main}
                      </span>
                    </div>
                  </div>

                  {/* Приоритет саб-статов */}
                  <div className="p-3 rounded-xl bg-black/50 border border-white/[0.07]">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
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
      <div className="glass-panel p-6 space-y-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Swords size={20} className="text-accent-light" />
            <span>Рейтинг оружия и % эффективности</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {weaponsList.length
              ? 'Сравнение урона сигнатурного и альтернативного оружия относительно топ-1 сборки'
              : 'Нет данных'}
          </p>
        </div>

        <div className="space-y-3">
          {weaponsList.map((w: any, idx: number) => {
            const percent =
              typeof w.percent === 'number' && !Number.isNaN(w.percent)
                ? w.percent
                : idx === 0
                ? 100
                : Math.max(70, 100 - idx * 8);

            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#090a10]/90 border border-white/10 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        idx === 0 || w.isBest
                          ? 'bg-amber-400 text-[#09090b]'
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
                    <span className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black tabular-nums">
                      {percent}% пользы
                    </span>
                  </div>
                </div>

                {/* Шкала % пользы */}
                <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, Math.max(15, percent))}%` }}
                    className={`h-full rounded-full ${
                      percent >= 98
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-200'
                        : 'bg-gradient-to-r from-[#caa07d] to-amber-500/70'
                    }`}
                  />
                </div>

                {w.passive && (
                  <p className="text-xs text-gray-400 leading-relaxed pt-1">
                    {w.passive}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <BuildSharer key={character.id} character={character} />

      {/* БЛОК 4: СИЛЬНЫЕ И СЛАБЫЕ СТОРОНЫ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel p-5 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-emerald-300 flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>Сильные стороны</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-gray-200">
            {(character.strengths ?? []).map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-400 font-black mt-0.5">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel p-5 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-rose-300 flex items-center gap-2">
            <AlertTriangle size={16} />
            <span>Слабые стороны</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-gray-200">
            {(character.weaknesses ?? []).map((w, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-rose-400 font-black mt-0.5">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
