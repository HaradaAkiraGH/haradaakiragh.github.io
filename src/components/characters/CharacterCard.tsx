import { Link } from 'react-router-dom';
import { useSettings } from '../../hooks/useSettings';
import type { Character } from '../../data/types';
import type { CharacterArtBundle } from '../../utils/adminStorage';
import { characterTitle } from '../../utils/characterTitle';
import { getTowerTier } from '../../utils/characterTier';
import { ELEMENTS, WEAPON_LABELS, WEAPON_ICONS } from '../../utils/constants';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';
import './catalog.css';

interface Props {
  character: Character;
  artwork?: CharacterArtBundle;
  chain?: number;
}

export const CharacterCard = ({ character, artwork, chain }: Props) => {
  const { id, name, rarity, role, weapon, element } = character;
  const title = characterTitle(character.title);
  const [{ showMetaBadge }] = useSettings();
  const tier = showMetaBadge !== false && getTowerTier(character);

  return (
    <Link to={`/characters/${id}`} className="resonator-card focus-ring" aria-label={`Открыть страницу персонажа ${name}`}>
      <div className="resonator-art">
        <ImagePlaceholder id={id} initials={name.slice(0, 2)} element={element} variant="card" artwork={artwork} className="size-full" />
        <div className="resonator-badges">
          <span title={ELEMENTS[element].label}><img src={ELEMENTS[element].icon} alt={ELEMENTS[element].label} /></span>
          {chain != null && <span title="Цепь резонанса">S{chain}</span>}
          {tier && <span className="resonator-tier" title="Башня невзгод">{tier}</span>}
        </div>
      </div>
      <div className="resonator-body">
        <p><span>{rarity} ★</span> {role}</p>
        <h3>{name}</h3>
        {title && <div className="resonator-title">{title}</div>}
        <div className="resonator-foot">
          <span>{ELEMENTS[element].label}</span>
          {WEAPON_ICONS[weapon] && <img src={WEAPON_ICONS[weapon]} alt={WEAPON_LABELS[weapon]} title={WEAPON_LABELS[weapon]} />}
        </div>
      </div>
    </Link>
  );
};
