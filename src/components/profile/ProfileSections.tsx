import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Clock, Users, Compass, Sparkles, Heart, LayoutGrid, Award, Dice5 } from 'lucide-react';
import { CHARACTERS, getCharacterById } from '../../data/characters';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

import type { ProfileModel } from './useProfile';

export function ProfileSections({
  mapPercent,
  achievements,
  computedLevelData,
  toggleFavoriteChar,
  custom,
  pullChains,
  activeSection,
  setActiveSection,
  viewAsVisitor,
}: ProfileModel) {
  return (
    <>
      {/* ==================== НИЖНЯЯ СЕТКА: КОНТЕНТ СЛЕВА + МЕНЮ СПРАВА ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,270px] gap-6 items-start">
        <div className="space-y-5 min-w-0">
          {/* КАРТОЧКА УРОВНЯ ПРОФИЛЯ */}
          <div className="relative overflow-hidden rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-[#261214]/90 via-[#141218]/95 to-[#121216]/95 border border-rose-500/25 shadow-[0_15px_45px_rgba(0,0,0,0.65)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-rose-600/20 blur-3xl"
            />
            <div className="relative flex items-center gap-4 sm:gap-5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-b from-rose-500/25 to-orange-950/60 border-2 border-rose-500/60 shadow-[0_0_24px_rgba(244,63,94,0.45)] flex items-center justify-center shrink-0">
                <span className="text-sm sm:text-base font-black text-orange-100 tracking-tight">
                  {computedLevelData.shortLabel}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-lg sm:text-xl font-black text-white">
                      Уровень {computedLevelData.level}
                    </span>
                    <span className="text-xs font-semibold text-gray-400">
                      {computedLevelData.xpFormatted} XP
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm font-black text-rose-400">
                    {computedLevelData.percent}%
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-black/60 border border-white/[0.06] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${computedLevelData.percent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 via-orange-500 to-amber-400 shadow-[0_0_12px_rgba(249,115,22,0.8)]"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 mt-2 text-xs text-gray-400">
                  <span>
                    Эра: <strong className="text-gray-200">{computedLevelData.era}</strong>
                  </span>
                  <span>
                    ещё <strong className="text-gray-200">{computedLevelData.remainingXp} XP</strong> до{' '}
                    {computedLevelData.nextLevel} уровня
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 ПЛИТКИ СТАТИСТИКИ */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-panel p-5 relative overflow-hidden">
              <Clock size={16} className="absolute top-4 right-4 text-gray-500" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {custom.hoursSpent} ч
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-1">
                В СОЛАРИС-3
              </p>
            </div>

            <div className="glass-panel p-5 relative overflow-hidden">
              <Users size={16} className="absolute top-4 right-4 text-gray-500" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {custom.favoriteCharIds.length}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-1">
                ИЗБРАННЫХ
              </p>
            </div>

            <div className="glass-panel p-5 relative overflow-hidden">
              <Compass size={16} className="absolute top-4 right-4 text-gray-500" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {mapPercent}%
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-1">
                ЗАЧИСТКА КАРТЫ
              </p>
            </div>

            <div className="glass-panel p-5 relative overflow-hidden">
              <Trophy size={16} className="absolute top-4 right-4 text-gray-500" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {achievements.filter((a) => a.done).length}/{achievements.length}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-1">
                ДОСТИЖЕНИЯ
              </p>
            </div>
          </div>

          {/* ВКЛАДКИ: Витрина с авто-бейджами созвездий S0–S6 / Достижения */}
          <AnimatePresence mode="wait">
            {activeSection !== 'main' && (
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {(activeSection === 'showcase' || activeSection === 'favorites') && (
                  <div className="glass-panel p-5 sm:p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-xl font-bold text-white">
                          Витрина резонаторов ({custom.favoriteCharIds.length})
                        </h2>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Созвездия <strong className="text-amber-300">S0–S6</strong> подтягиваются на карточки автоматически из твоих круток в Pull Tracker
                        </p>
                      </div>
                      <Link
                        to="/pulls"
                        className="text-xs font-bold text-accent-light hover:underline flex items-center gap-1.5"
                      >
                        <Dice5 size={14} />
                        <span>Обновить из круток</span>
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      {custom.favoriteCharIds.map((cid) => {
                        const char = getCharacterById(cid);
                        if (!char) return null;
                        const chain = pullChains[char.id];
                        return (
                          <div
                            key={cid}
                            className="group relative rounded-2xl overflow-hidden border border-white/15 bg-[#0b0d14] aspect-[3/4]"
                          >
                            <Link to={`/characters/${char.id}`} className="block w-full h-full">
                              <ImagePlaceholder
                                id={char.id}
                                initials={char.name.slice(0, 2)}
                                element={char.element}
                                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                                <p className="font-bold text-sm text-white truncate">{char.name}</p>
                                <p className="text-[11px] text-accent-light truncate">
                                  {char.title}
                                </p>
                              </div>
                            </Link>

                            {/* Золотой бейдж созвездия S0–S6 из истории круток */}
                            <span
                              title={
                                typeof chain === 'number'
                                  ? `Резонансная цепь S${chain} (по данным круток)`
                                  : 'Базовый S0'
                              }
                              className={`absolute top-2 left-2 px-2 py-0.5 rounded-lg text-[11px] font-black tracking-wider border backdrop-blur-md ${
                                typeof chain === 'number' && chain > 0
                                  ? 'bg-amber-500/85 text-[#09090b] border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.7)]'
                                  : 'bg-black/65 text-amber-200 border-amber-400/40'
                              }`}
                            >
                              S{typeof chain === 'number' ? chain : 0}
                            </span>

                            {!viewAsVisitor && (
                              <button
                                type="button"
                                onClick={() => toggleFavoriteChar(char.id)}
                                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-rose-400 hover:bg-black/80"
                                title="Убрать из любимого"
                              >
                                <Heart size={14} fill="currentColor" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {!viewAsVisitor && (
                      <div className="pt-4 border-t border-white/10">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                          Быстрый выбор любимых персонажей:
                        </p>
                        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-1">
                          {CHARACTERS.map((c) => {
                            const fav = custom.favoriteCharIds.includes(c.id);
                            const chChain = pullChains[c.id];
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => toggleFavoriteChar(c.id)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                                  fav
                                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                                    : 'bg-white/[0.04] border-white/10 text-gray-400 hover:text-white'
                                }`}
                              >
                                <Heart size={11} fill={fav ? 'currentColor' : 'none'} />
                                <span>{c.name}</span>
                                {typeof chChain === 'number' && (
                                  <span className="text-[10px] text-amber-300 font-black">
                                    S{chChain}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === 'achievements' && (
                  <div className="glass-panel p-5 sm:p-6 space-y-4">
                    <div>
                      <h2 className="text-xl font-bold text-white">Достижения профиля</h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Выполняй активности на сайте, чтобы повышать уровень профиля
                      </p>
                    </div>
                    <div className="space-y-3">
                      {achievements.map((a) => (
                        <div
                          key={a.id}
                          className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                            a.done
                              ? 'bg-emerald-500/10 border-emerald-400/30'
                              : 'bg-white/[0.03] border-white/10 opacity-70'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                a.done
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                  : 'bg-white/5 text-gray-500 border border-white/10'
                              }`}
                            >
                              <Award size={20} />
                            </div>
                            <div>
                              <h3 className="font-bold text-sm text-white">{a.title}</h3>
                              <p className="text-xs text-gray-400 mt-0.5">{a.desc}</p>
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-lg bg-black/40 border border-white/10 text-[11px] font-semibold text-accent-light shrink-0">
                            {a.reward}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ПРАВАЯ КОЛОНКА НАВИГАЦИИ ПО ПРОФИЛЮ */}
        <div className="glass-panel p-2.5 space-y-1">
          {(
            [
              { id: 'main', label: 'Основное', icon: LayoutGrid },
              { id: 'showcase', label: 'Витрина', icon: Sparkles },
              { id: 'favorites', label: 'Любимое', icon: Heart },
              { id: 'achievements', label: 'Достижения', icon: Trophy },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left ${
                  active
                    ? 'bg-purple-600/25 text-purple-200 border border-purple-400/35 shadow-[0_0_16px_rgba(147,51,234,0.25)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon size={17} className={active ? 'text-purple-300' : 'text-gray-500'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
