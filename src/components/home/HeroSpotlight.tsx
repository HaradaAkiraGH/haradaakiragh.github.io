import { useEffect, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calculator, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCharacterById } from '../../data/characters';
import { PRYDWEN_CHAR_META } from '../../data/prydwenMeta';
import type { ElementType } from '../../data/types';
import { ELEMENTS, TIER_STYLES, WEAPON_ICONS, WEAPON_LABELS } from '../../utils/constants';
import { getCachedResonanceChains } from '../../utils/pullMatch';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

const SPOTLIGHT_IDS = ['camellya', 'cartethyia', 'shorekeeper', 'changli', 'jinhsi', 'phrolova'];

const ELEMENT_GLOW: Record<ElementType, string> = {
  Havoc: '#863644',
  Aero: '#386b5a',
  Spectro: '#796641',
  Fusion: '#914b36',
  Glacio: '#376781',
  Electro: '#65477c',
};

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function getMotionPreference() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

export function HeroSpotlight() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, getMotionPreference);
  const [chains] = useState(getCachedResonanceChains);
  const count = SPOTLIGHT_IDS.length;
  const character = getCharacterById(SPOTLIGHT_IDS[index]);

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setTimeout(() => setIndex((index + 1) % count), 7000);
    return () => window.clearTimeout(timer);
  }, [count, focused, hovered, index, paused, reducedMotion]);

  if (!character) return null;

  const select = (next: number) => setIndex((next + count) % count);
  const element = ELEMENTS[character.element];
  const meta = Object.hasOwn(PRYDWEN_CHAR_META, character.id) ? PRYDWEN_CHAR_META[character.id] : undefined;
  const towerTier = meta?.toa ?? character.metaRating.tower;
  const wastesTier = meta?.wastes ?? character.metaRating.realm;
  const title = character.title.trim();
  const chain = chains[character.id];

  return (
    <section
      aria-label="Витрина резонаторов"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="glass-panel home-glass-panel home-glass-hero isolate flex min-h-[25rem] min-w-0 flex-col overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div
            key={character.id}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(ellipse at 86% 32%, ${ELEMENT_GLOW[character.element]}99, transparent 70%)`,
            }}
          >
            <div className="home-glass-hero-art absolute inset-y-0 right-0 w-[66%] overflow-hidden">
              <ImagePlaceholder
                id={character.id}
                initials=""
                element={character.element}
                variant="splash"
                className="h-full w-full"
              />
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="home-glass-art-shade absolute inset-0" />
      </div>

      <div className="flex flex-1 flex-col items-start justify-center gap-4 px-5 py-7 sm:px-8 sm:py-8 lg:py-7">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] home-glass-label">
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-current" />
          Резонатор в фокусе
        </p>

        <div key={character.id} className="home-glass-hero-copy flex max-w-full flex-col items-start gap-4">
          <div className="max-w-full">
            <h1 className="text-[clamp(2rem,4.2vw,4.5rem)] font-extrabold leading-none tracking-tight text-[#fcf4ec] drop-shadow-md">
              {character.name}
            </h1>
            {title && title !== '—' && title !== '-' && (
              <p className="mt-2 text-sm font-medium text-[#ecd3bd] sm:text-base">{title}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#0c0d13]/80 px-2.5 py-1 text-gray-100">
              <img src={element.icon} alt="" className="h-4 w-4" />
              {element.label}
              <span aria-hidden="true" className="h-3 w-px bg-white/20" />
              <img src={WEAPON_ICONS[character.weapon]} alt="" className="h-4 w-4" />
              {WEAPON_LABELS[character.weapon]}
            </span>
            {towerTier !== '-' && (
              <span className={`rounded-md border px-2 py-1 shadow-none ${TIER_STYLES[towerTier]}`}>
                Башня {towerTier}
              </span>
            )}
            {wastesTier !== '-' && (
              <span className={`rounded-md border px-2 py-1 shadow-none ${TIER_STYLES[wastesTier]}`}>
                Wastes {wastesTier}
              </span>
            )}
          </div>

          {character.strengths.length > 0 && (
            <p className="line-clamp-2 max-w-[28ch] text-sm leading-relaxed text-gray-200 xl:max-w-[39ch]">
              {character.strengths.join(' · ')}
            </p>
          )}

          {typeof chain === 'number' && (
            <p className="text-xs font-medium text-[#ecd3bd]">В коллекции · S{chain}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/characters/${character.id}`}
            className="home-glass-control focus-ring inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#caa07d] px-3 text-xs font-extrabold text-[#100f12] transition-colors hover:bg-[#e3ba98] sm:px-4 sm:text-sm"
          >
            Билд и гайд <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link
            to="/calculator"
            className="home-glass-control focus-ring inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/20 bg-[#0c0d13]/80 px-3 text-xs font-semibold text-[#f3e8df] transition-colors hover:border-[#caa07d]/60 sm:px-4 sm:text-sm"
          >
            <Calculator size={15} aria-hidden="true" /> Оценить Эхо
          </Link>
        </div>
      </div>

      <div className="home-glass-carousel flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div role="group" aria-label="Выбрать резонатора" className="grid w-full max-w-[26rem] grid-cols-6 gap-1.5 max-[350px]:grid-cols-3 sm:max-w-[19rem]">
          {SPOTLIGHT_IDS.map((id, position) => {
            const item = getCharacterById(id);
            if (!item) return null;
            const active = position === index;
            return (
              <button
                key={id}
                type="button"
                aria-label={item.name}
                aria-pressed={active}
                title={item.name}
                onClick={() => select(position)}
                className="home-glass-portrait focus-ring relative h-11 min-w-0 cursor-pointer overflow-hidden rounded-lg border"
              >
                <ImagePlaceholder id={id} initials="" element={item.element} variant="icon" className="h-full w-full" />
                <span aria-hidden="true" className="home-glass-portrait-line absolute inset-x-0 bottom-0 h-0.5 bg-[#f7d8b8]" />
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center justify-end text-[#ddc7b5]">
          <button type="button" className="home-glass-control focus-ring grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10" aria-label="Предыдущий резонатор" onClick={() => select(index - 1)}>
            <ChevronLeft size={18} />
          </button>
          <span className="px-1 text-xs tabular-nums" aria-label={`Резонатор ${index + 1} из ${count}`}>{index + 1} / {count}</span>
          <button type="button" className="home-glass-control focus-ring grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10" aria-label="Следующий резонатор" onClick={() => select(index + 1)}>
            <ChevronRight size={18} />
          </button>
          {!reducedMotion && (
            <button type="button" className="home-glass-control focus-ring grid h-11 w-11 place-items-center rounded-lg hover:bg-white/10" aria-label={paused ? 'Возобновить автопрокрутку' : 'Остановить автопрокрутку'} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
