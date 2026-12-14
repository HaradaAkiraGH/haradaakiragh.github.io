import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Sliders } from 'lucide-react';
import { CharacterTabs } from '../components/characters/CharacterTabs';
import { ImagePlaceholder } from '../components/ui/ImagePlaceholder';
import { StellarMark } from '../components/ui/StellarMark';
import type { Character } from '../data/types';
import { useAuth } from '../hooks/useAuth';
import { useCharacterCatalog } from '../hooks/useCharacterCatalog';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getCharacterMeta } from '../utils/characterTier';
import { characterTitle } from '../utils/characterTitle';
import { ELEMENTS, WEAPON_ICONS, WEAPON_LABELS } from '../utils/constants';
import { getCharacterResonanceChain } from '../utils/pullMatch';
import '../components/characters/encyclopedia.css';
import '../components/characters/character.css';

function CharacterHero({ character }: { character: Character }) {
  const [clean, setClean] = useState(false);
  const { id, name, rarity, role, element, weapon } = character;
  const skills = Array.isArray(character.skills) ? character.skills : [];
  const title = characterTitle(character.title);
  const { toa, wastes, tags } = getCharacterMeta(character);
  const chain = getCharacterResonanceChain(id);
  const highlights = [
    { label: 'Навык резонанса', skill: skills.find(s => s.type === 'Skill') ?? skills[1] },
    { label: 'Освобождение резонанса', skill: skills.find(s => s.type === 'Liberation') ?? skills[3] },
    { label: 'Контур Форте', skill: skills.find(s => s.type === 'Forte') ?? skills[2] },
  ].filter(item => item.skill?.name);

  return (
    <section className="character-hero amber-edge" data-clean={clean}>
      <div className="character-banner">
        <ImagePlaceholder id={id} initials={name.slice(0, 2)} element={element} variant="splash" className="size-full" />
      </div>
      <button className="art-toggle focus-ring" aria-pressed={clean} onClick={() => setClean(!clean)}>
        {clean ? <Eye size={15} /> : <EyeOff size={15} />}
        {clean ? 'Показать инфо' : 'Чистый арт'}
      </button>
      {!clean && (
        <div className="character-copy">
          <div className="archive-eyebrow">
            <StellarMark size={17} /> {rarity} ★ <span>·</span> {role}
            {chain != null && <span className="mechanic">S{chain}</span>}
          </div>
          <div>
            <h1 data-long={name.length > 10}>{name}</h1>
            {title && <p className="hero-title">{title}</p>}
          </div>
          <div className="hero-types">
            <img src={ELEMENTS[element].icon} alt="" />{ELEMENTS[element].label}
            <span />
            {WEAPON_ICONS[weapon] && <img src={WEAPON_ICONS[weapon]} alt="" />}
            {WEAPON_LABELS[weapon] || 'Нет данных'}
          </div>
          <div className="hero-ranks">
            <span>Башня <b>{toa ?? 'Нет данных'}</b></span>
            <span>Пустоши <b>{wastes ?? 'Нет данных'}</b></span>
          </div>
          {tags.length > 0 && <div className="filter-line">{tags.map(tag => <span className="mechanic" key={tag}>{tag}</span>)}</div>}
          {highlights.length > 0 && (
            <dl className="hero-highlights">
              {highlights.map(({ label, skill }) => (
                <div key={label}><dt>{label}</dt><dd>{skill.name}</dd></div>
              ))}
            </dl>
          )}
        </div>
      )}
    </section>
  );
}

export const CharacterPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const character = useCharacterCatalog().find(c => c.id === id);
  useDocumentMeta({
    title: character ? `${character.name} — Билд, Эхо и Гайд · Stellar Wiki` : 'Персонаж — Stellar Wiki',
    description: character
      ? `Полный гайд и билд на ${character.name} (${character.element} / ${character.weapon}) в Wuthering Waves.`
      : 'Страница резонатора Wuthering Waves.',
  });

  if (!character) return (
    <div className="glass-panel space-y-4 p-8 text-center">
      <h1 className="text-xl font-bold">Резонатор не найден</h1>
      <Link to="/characters" className="ui-primary focus-ring"><ArrowLeft size={15} />К списку персонажей</Link>
    </div>
  );

  return (
    <div className="encyclopedia character-guide">
      <div className="character-links">
        <Link to="/characters" className="focus-ring"><ArrowLeft size={16} />К списку персонажей</Link>
        {user?.role === 'admin' && (
          <Link to="/admin" className="focus-ring" aria-label="Редактировать в Админке">
            <Sliders size={14} />Редактировать
          </Link>
        )}
      </div>
      <CharacterHero key={character.id} character={character} />
      <CharacterTabs key={character.id} character={character} />
    </div>
  );
};

export default CharacterPage;
