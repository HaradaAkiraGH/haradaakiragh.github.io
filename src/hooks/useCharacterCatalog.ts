import { useEffect, useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { initAdminRuntimeSync } from '../utils/adminStorage';

// Публикуем новый массив после асинхронных правок, чтобы обновились и сортировка, и карточки.
export function useCharacterCatalog() {
  const [characters, setCharacters] = useState(() => [...CHARACTERS]);
  useEffect(() => {
    let active = true;
    void initAdminRuntimeSync().then(() => {
      if (active) setCharacters([...CHARACTERS]);
    });
    return () => { active = false; };
  }, []);
  return characters;
}
