import { Link } from 'react-router-dom';
import { enter, useMotionDisabled } from '../../utils/motion';
import { motion } from 'framer-motion';
import { Trophy, Clock, Users, Sparkles, Heart, LayoutGrid, Award, Dice5 } from 'lucide-react';
import { CHARACTERS, getCharacterById } from '../../data/characters';
import { characterTitle } from '../../utils/characterTitle';
import { SegmentedTabs } from '../ui/SegmentedTabs';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

import type { ProfileModel } from './useProfile';

export function ProfileSections({
  achievements,
  computedLevelData,
  toggleFavoriteChar,
  custom,
  pullChains,
  activeSection,
  setActiveSection,
  viewAsVisitor,
}: ProfileModel) {
  const disabled = useMotionDisabled();
  return (
    <>
      <div className="[&>div]:grid [&>div]:grid-cols-2 sm:[&>div]:grid-cols-4 [&_button]:rounded-full [&_button]:flex [&_button]:items-center [&_button]:justify-center [&_button]:gap-2">
        <SegmentedTabs
          label="Разделы профиля"
          value={activeSection}
          onChange={setActiveSection}
          options={[
            { value: 'main', label: <><LayoutGrid size={15} />Основное</> },
            { value: 'showcase', label: <><Sparkles size={15} />Витрина</> },
            { value: 'favorites', label: <><Heart size={15} />Любимое</> },
            { value: 'achievements', label: <><Trophy size={15} />Достижения</> },
          ]}
        />
      </div>
      {activeSection === 'main' && (
        <div className="space-y-4">
          <div className="glass-panel p-5 sm:p-6">
            <div className="relative flex items-center gap-4 sm:gap-5">
              <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/40 hidden sm:flex items-center justify-center shrink-0">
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
                    <span className="text-xs font-semibold text-gray-300">
                      {computedLevelData.xpFormatted} XP
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm font-black text-[#efbd93]">
                    {computedLevelData.percent}%
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-black/60 border border-white/[0.06] overflow-hidden">
                  <motion.div
                    initial={disabled ? false : { scaleX: 0 }}
                    animate={{ scaleX: computedLevelData.percent / 100 }}
                    transition={{ ...enter, duration: 0.36 }}
                    className="h-full origin-left rounded-full bg-[#efbd93]"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 mt-2 text-xs text-gray-300">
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

          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <div className="glass-panel p-3 sm:p-5 relative overflow-hidden">
              <Clock size={16} className="mb-2 sm:absolute sm:top-5 sm:right-5 text-[#efbd93]" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {custom.hoursSpent} ч
              </p>
              <p className="text-[10px] sm:text-xs font-semibold text-gray-300 mt-1">
                В Соларис-3
              </p>
            </div>

            <div className="glass-panel p-3 sm:p-5 relative overflow-hidden">
              <Users size={16} className="mb-2 sm:absolute sm:top-5 sm:right-5 text-[#efbd93]" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {custom.favoriteCharIds.length}
              </p>
              <p className="text-[10px] sm:text-xs font-semibold text-gray-300 mt-1">
                Избранных
              </p>
            </div>

            <div className="glass-panel p-3 sm:p-5 relative overflow-hidden">
              <Trophy size={16} className="mb-2 sm:absolute sm:top-5 sm:right-5 text-[#efbd93]" />
              <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                {achievements.filter((a) => a.done).length}/{achievements.length}
              </p>
              <p className="text-[10px] sm:text-xs font-semibold text-gray-300 mt-1">
                Достижения
              </p>
            </div>
          </div>

        </div>
      )}
      {/* ВКЛАДКИ: Витрина с авто-бейджами созвездий S0–S6 / Достижения */}
      {activeSection !== 'main' && (
        <motion.div
          key={activeSection}
          initial={disabled ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={enter}
        >
          {(activeSection === 'showcase' || activeSection === 'favorites') && (
            <div className="glass-panel flex flex-col p-4 sm:p-6 gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2 -order-2">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {activeSection === 'favorites' ? 'Любимые резонаторы' : 'Витрина резонаторов'} ({custom.favoriteCharIds.length})
                  </h2>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Цепи S0–S6 обновляются из истории круток.
                  </p>
                </div>
                <Link
                  to="/pulls"
                  className="text-xs font-bold text-accent-light hover:underline flex items-center gap-1.5"
                >
                  <Dice5 size={14} />
                  <span>К истории круток</span>
                </Link>
              </div>

              {custom.favoriteCharIds.length === 0 && <p className="rounded-2xl border border-dashed border-white/15 p-5 text-sm text-gray-300">
                {viewAsVisitor ? 'Витрина пока пуста.' : 'Добавьте любимого резонатора: его портрет и цепь появятся на витрине.'}</p>}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 empty:hidden">
                {custom.favoriteCharIds.map((cid) => {
                  const char = getCharacterById(cid);
                  if (!char) return null;
                  const chain = pullChains[char.id];
                  const title = characterTitle(char.title);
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
                        <div className="absolute inset-x-0 bottom-0 p-3 pt-10 bg-gradient-to-t from-black via-black/75 to-transparent">
                          <p className="font-bold text-sm text-white leading-tight">{char.name}</p>
                          {title && <p className="text-[11px] text-gray-200 line-clamp-2">{title}</p>}
                        </div>
                      </Link>

                      {typeof chain === 'number' && (
                        <span className="absolute top-2 left-2 px-2 py-1 rounded-lg text-xs font-bold border border-white/10 bg-bg-secondary text-[#efbd93]">
                          S{chain}
                        </span>
                      )}

                      {!viewAsVisitor && (
                        <button
                          type="button"
                          onClick={() => toggleFavoriteChar(char.id)}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-[#efbd93] hover:bg-black/80"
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
                <div className={activeSection === 'favorites' ? 'order-first' : 'pt-4 border-t border-white/10'}>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-300 mb-2.5">
                    Выбрать любимых персонажей
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-1">
                    {CHARACTERS.map((c) => {
                      const fav = custom.favoriteCharIds.includes(c.id);
                      const chChain = pullChains[c.id];
                      return (
                        <button
                          key={c.id}
                          aria-pressed={fav}
                          type="button"
                          onClick={() => toggleFavoriteChar(c.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                            fav
                              ? 'bg-ivory border-ivory text-bg'
                              : 'bg-white/[0.04] border-white/10 text-gray-300 hover:text-white'
                          }`}
                        >
                          <Heart size={11} fill={fav ? 'currentColor' : 'none'} />
                          <span>{c.name}</span>
                          {typeof chChain === 'number' && (
                            <span className="text-[10px] font-black">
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
                <p className="text-xs text-gray-300 mt-0.5">
                  Выполняй активности на сайте, чтобы повышать уровень профиля
                </p>
              </div>
              <div className="space-y-3">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                      a.done
                        ? 'bg-emerald-500/10 border-emerald-400/30'
                        : 'bg-white/[0.03] border-white/10'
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
                        <p className="text-xs text-gray-300 mt-0.5">{a.desc}</p>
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
    </>
  );
}
