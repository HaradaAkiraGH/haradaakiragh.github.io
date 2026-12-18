import { Link } from 'react-router-dom';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';
import { ELEMENTS } from '../../utils/constants';
import type { Character } from '../../data/types';
import './portraits.css';

interface Props {
  character: Character;
  chain?: number;
  caption?: string;
}

export function MemberPortrait({ character, caption, chain }: Props) {
  const { id, name, element } = character;
  const el = ELEMENTS[element];
  return (
    <Link to={`/characters/${id}`} className="member focus-ring" title={name}>
      <div className="member-portrait">
        <ImagePlaceholder id={id} initials={name.slice(0, 2)} element={element} variant="icon" className="size-full" />
        <span className="member-element"><img src={el.icon} alt={el.label} /></span>
        {chain != null && <span className="member-chain" title="Ваша цепь резонанса" aria-label={`Ваша цепь резонанса: S${chain}`}>S{chain}</span>}
      </div>
      <span className="member-name">{name}</span>
      {caption && <span className="member-note">{caption}</span>}
    </Link>
  );
}
