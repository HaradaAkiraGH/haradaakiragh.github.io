import { useState } from 'react';
import { CHARACTERS } from '../../data/characters';
import { apiSaveCharacterOverride } from '../../utils/api';
import {
  getCustomCharacters,
  saveCustomCharacters,
  saveCharacterArtBundle,
  CharacterArtTransforms,
  DEFAULT_ART_TRANSFORMS,
} from '../../utils/adminStorage';
import { slugifyName, createEmptyCharacter } from '../../utils/adminCharacterDraft';
import type { AdminActions } from './types';

export function useCharacterCreation(
  { token, notify, setBusy }: AdminActions,
  onCreated: (id: string) => void,
) {
  const [newChar, setNewChar] = useState<any>(() => createEmptyCharacter());
  const [newCardUrl, setNewCardUrl] = useState<string>(`${import.meta.env.BASE_URL}images/Camellya_Card.webp`);
  const [newIconUrl, setNewIconUrl] = useState<string>('');
  const [newSplashUrl, setNewSplashUrl] = useState<string>('');
  const [newTransforms, setNewTransforms] = useState<CharacterArtTransforms>(
    () => JSON.parse(JSON.stringify(DEFAULT_ART_TRANSFORMS)),
  );
  const [autoSlug, setAutoSlug] = useState(true);

  const handleNewCharNameChange = (name: string) => {
    const nextId = autoSlug ? slugifyName(name) || 'new-resonator' : newChar.id;
    setNewChar((prev: any) => ({ ...prev, name, id: nextId }));
  };

  const handleCreateNewCharacter = async () => {
    const cleanId = slugifyName(newChar.id || newChar.name);
    if (!cleanId || !newChar.name.trim()) {
      notify('err', 'Укажи имя и корректный латинский ID персонажа');
      return;
    }

    if (CHARACTERS.some(c => c.id === cleanId) || getCustomCharacters().some(c => c.id === cleanId)) {
      notify('err', 'Этот ID уже занят. Измените ID или откройте существующую карточку в редакторе.');
      return;
    }
    if (!['hp', 'atk', 'def'].every(key => Number.isFinite(newChar.stats?.[key]) && newChar.stats[key] >= 0)) {
      notify('err', 'HP, ATK и DEF должны быть неотрицательными числами.');
      return;
    }
    setBusy(true);
    try {
      const finalChar = {
        ...newChar,
        id: cleanId,
        name: newChar.name.trim(),
        title: newChar.title.trim() || 'Резонатор Соларис-3',
      };

      saveCharacterArtBundle(cleanId, {
        card: newCardUrl.trim(),
        icon: newIconUrl.trim(),
        splash: newSplashUrl.trim(),
        transforms: newTransforms,
      });

      const existingCustom = getCustomCharacters().filter((c) => c.id !== cleanId);
      saveCustomCharacters([finalChar, ...existingCustom]);

      if (token) {
        await apiSaveCharacterOverride(token, cleanId, {
          ...(finalChar as unknown as Record<string, unknown>),
          __cardImage: newCardUrl.trim(),
          __iconImage: newIconUrl.trim(),
          __splashImage: newSplashUrl.trim(),
          __artTransforms: newTransforms,
          __isCustomCharacter: true,
        });
      }

      onCreated(cleanId);
      notify(
        'ok',
        `Персонаж «${finalChar.name}» создан и добавлен в каталог сайта!`,
      );
      setNewChar(createEmptyCharacter());
      setNewIconUrl('');
      setNewSplashUrl('');
    } catch (e: any) {
      notify(
        'err',
        e instanceof Error
          ? `Создано локально, ошибка облака: ${e.message}`
          : 'Ошибка сохранения',
      );
    } finally {
      setBusy(false);
    }
  };

  const previewNewChar = { ...newChar, id: slugifyName(newChar.id || newChar.name) || 'new-resonator' };

  return {
    newChar,
    setNewChar,
    newCardUrl,
    setNewCardUrl,
    newIconUrl,
    setNewIconUrl,
    newSplashUrl,
    setNewSplashUrl,
    newTransforms,
    setNewTransforms,
    autoSlug,
    setAutoSlug,
    handleNewCharNameChange,
    handleCreateNewCharacter,
    previewNewChar,
  };
}

export type CreationModel = ReturnType<typeof useCharacterCreation>;
