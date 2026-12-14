import { useEffect, useState } from 'react';
import { useMotionDisabled, usePressMotion, portrait } from '../../utils/motion';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calculator, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCharacterById } from '../../data/characters';
import { getCharacterMeta } from '../../utils/characterTier';
import type { ElementType } from '../../data/types';
import { ELEMENTS, WEAPON_ICONS, WEAPON_LABELS } from '../../utils/constants';
import { getCachedResonanceChains } from '../../utils/pullMatch';
import { characterTitle } from '../../utils/characterTitle';
import { StellarMark } from '../ui/StellarMark';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

const MotionLink = motion.create(Link);
const SPOTLIGHT_IDS = ['camellya', 'cartethyia', 'shorekeeper', 'changli', 'jinhsi', 'phrolova'];

const ELEMENT_GLOW: Record<ElementType, string> = {
  Havoc: '#863644',
  Aero: '#386b5a',
  Spectro: '#796641',
  Fusion: '#914b36',
  Glacio: '#376781',
  Electro: '#65477c',
};

export function HeroSpotlight() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useMotionDisabled();
  const [chains] = useState(getCachedResonanceChains);
  const count = SPOTLIGHT_IDS.length;
  const character = getCharacterById(SPOTLIGHT_IDS[index]);

  const press = usePressMotion();
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  if (!character) return null;

  const select = (next: number) => setIndex((next + count) % count);
  const element = ELEMENTS[character.element];
  const { toa: towerTier, wastes: wastesTier } = getCharacterMeta(character);
  const title = characterTitle(character.title);
  const chain = chains[character.id];

  return (
    <section
      aria-label="Витрина резонаторов"
      onPointerEnter={event => setHovered(event.pointerType === 'mouse')}
      onPointerLeave={() => setHovered(false)}
      onFocus={event => setFocused(event.target.matches(':focus-visible'))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="spotlight home-panel"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div
            key={character.id}
            initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={reducedMotion ? { duration: 0 } : portrait}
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
              {towerTier && <span className="spotlight-tier">Башня <b>{towerTier}</b></span>}
              {wastesTier && <span className="spotlight-tier">Пустоши <b>{wastesTier}</b></span>}
              {typeof chain === 'number' && <span className="spotlight-tier" title="В коллекции">S{chain}</span>}
            </div>
          </div>
          {character.strengths.length > 0 && (
            <p className="spotlight-strengths">{character.strengths.join(' · ')}</p>
          )}
        </div>

        <div key={`actions-${character.id}`} className="spotlight-actions flex flex-wrap gap-2.5">
          <MotionLink {...press} to={`/characters/${character.id}`} className="ui-primary focus-ring">
            Билд и гайд <ArrowRight size={16} aria-hidden="true" />
          </MotionLink>
          <MotionLink {...press} to="/calculator" className="ui-secondary focus-ring">
            <Calculator size={16} aria-hidden="true" /> Оценить Эхо
          </MotionLink>
        </div>
      </div>

      {!reducedMotion && (
        <div className="spotlight-timer" aria-hidden="true">
          <span
            key={character.id}
            style={{ animationPlayState: paused || hovered || focused || hidden ? 'paused' : 'running' }}
            onAnimationEnd={() => select(index + 1)}
          />
        </div>
      )}

      <div className="spotlight-carousel">
        <div role="group" aria-label="Выбрать резонатора" className="spotlight-portraits">
          {SPOTLIGHT_IDS.map((id, position) => {
            const item = getCharacterById(id);
            if (!item) return null;
            return (
              <motion.button {...press}
                key={id}
                type="button"
                aria-label={item.name}
                aria-pressed={position === index}
                title={item.name}
                onClick={() => select(position)}
                className="spotlight-portrait focus-ring"
              >
                <ImagePlaceholder id={id} initials="" element={item.element} variant="icon" className="size-full" />
              </motion.button>
            );
          })}
        </div>
        <div className="spotlight-controls">
          {!reducedMotion && (
            <motion.button {...press} type="button" className="spotlight-pause focus-ring" aria-label={paused ? 'Возобновить автопрокрутку' : 'Остановить автопрокрутку'} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </motion.button>
          )}
          <motion.button {...press} type="button" className="spotlight-prev focus-ring" aria-label="Предыдущий резонатор" onClick={() => select(index - 1)}>
            <ChevronLeft size={17} />
          </motion.button>
          <span className="spotlight-index" aria-label={`Резонатор ${index + 1} из ${count}`}>
            <strong>0{index + 1}</strong> / 0{count}
          </span>
          <motion.button {...press} type="button" className="spotlight-next focus-ring" aria-label="Следующий резонатор" onClick={() => select(index + 1)}>
            <ChevronRight size={17} />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
