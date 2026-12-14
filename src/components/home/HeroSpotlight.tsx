import { useEffect, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calculator, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCharacterById } from '../../data/characters';
import { PRYDWEN_CHAR_META } from '../../data/prydwenMeta';
import type { ElementType } from '../../data/types';
import { ELEMENTS, WEAPON_ICONS, WEAPON_LABELS } from '../../utils/constants';
import { getCachedResonanceChains } from '../../utils/pullMatch';
import { characterTitle } from '../../utils/characterTitle';
import { StellarMark } from '../ui/StellarMark';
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
  const title = characterTitle(character.title);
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
      className="spotlight home-panel"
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
            style={{ backgroundImage: `radial-gradient(ellipse at 86% 28%, ${ELEMENT_GLOW[character.element]}99, transparent 70%)` }}
          >
            <div className="spotlight-art">
              <ImagePlaceholder id={character.id} initials="" element={character.element} variant="splash" className="size-full" />
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="spotlight-shade absolute inset-0" />
      </div>

      <div className="spotlight-info">
        <p className="home-kicker"><StellarMark size={16} /> Резонатор в фокусе</p>
        <div key={character.id} className="spotlight-copy">
          <h1 className="spotlight-name" data-long={character.name.length > 10}>{character.name}</h1>
          {title && <p className="spotlight-subtitle">{title}</p>}

          <div className="spotlight-specs">
            <span className="spotlight-type">
              <img src={element.icon} alt="" className="size-4" />
              {element.label}
              <span aria-hidden="true" className="mx-0.5 h-3 w-px bg-white/20" />
              <img src={WEAPON_ICONS[character.weapon]} alt="" className="size-4" />
              {WEAPON_LABELS[character.weapon]}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {towerTier !== '-' && <span className="spotlight-tier">Башня <b>{towerTier}</b></span>}
              {wastesTier !== '-' && <span className="spotlight-tier">Wastes <b>{wastesTier}</b></span>}
              {typeof chain === 'number' && <span className="spotlight-tier" title="В коллекции">S{chain}</span>}
            </div>
          </div>
          {character.strengths.length > 0 && (
            <p className="spotlight-strengths">{character.strengths.join(' · ')}</p>
          )}
        </div>

        <div className="spotlight-actions flex flex-wrap gap-2.5">
          <Link to={`/characters/${character.id}`} className="ui-primary focus-ring">
            Билд и гайд <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/calculator" className="ui-secondary focus-ring">
            <Calculator size={16} aria-hidden="true" /> Оценить Эхо
          </Link>
        </div>
      </div>

      <div className="spotlight-carousel">
        <div role="group" aria-label="Выбрать резонатора" className="spotlight-portraits">
          {SPOTLIGHT_IDS.map((id, position) => {
            const item = getCharacterById(id);
            if (!item) return null;
            return (
              <button
                key={id}
                type="button"
                aria-label={item.name}
                aria-pressed={position === index}
                title={item.name}
                onClick={() => select(position)}
                className="spotlight-portrait focus-ring"
              >
                <ImagePlaceholder id={id} initials="" element={item.element} variant="icon" className="size-full" />
              </button>
            );
          })}
        </div>
        <div className="spotlight-controls">
          {!reducedMotion && (
            <button type="button" className="spotlight-pause focus-ring" aria-label={paused ? 'Возобновить автопрокрутку' : 'Остановить автопрокрутку'} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
          <button type="button" className="spotlight-prev focus-ring" aria-label="Предыдущий резонатор" onClick={() => select(index - 1)}>
            <ChevronLeft size={17} />
          </button>
          <span className="spotlight-index" aria-label={`Резонатор ${index + 1} из ${count}`}>
            <strong>0{index + 1}</strong> / 0{count}
          </span>
          <button type="button" className="spotlight-next focus-ring" aria-label="Следующий резонатор" onClick={() => select(index + 1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
