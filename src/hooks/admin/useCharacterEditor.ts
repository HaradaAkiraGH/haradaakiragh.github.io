import { createEditorDraft } from '../../utils/editorDraft';
import { useCallback, useMemo, useState } from 'react';
import { CHARACTERS } from '../../data/characters';
import type { ElementType } from '../../data/types';
import { apiSaveCharacterOverride, apiDeleteCharacterOverride } from '../../utils/api';
import {
  getCustomCharacters,
  saveCustomCharacters,
  getLocalCharOverrides,
  saveLocalCharOverride,
  removeLocalCharOverride,
  saveCharacterArtBundle,
  CharacterArtTransforms,
  DEFAULT_ART_TRANSFORMS,
} from '../../utils/adminStorage';
import { createEmptyCharacter } from '../../utils/adminCharacterDraft';
import type { AdminActions } from './types';

function readCatalog() {
  return {
    characters: [...CHARACTERS],
    custom: getCustomCharacters(),
    overrides: getLocalCharOverrides(),
  };
}

export function useCharacterEditor({ token, notify, setBusy }: AdminActions) {
  const [catalog, setCatalog] = useState(readCatalog);
  const refreshCatalog = useCallback(() => setCatalog(readCatalog()), []);

  const [charSearch, setCharSearch] = useState('');
  const [charElFilter, setCharElFilter] = useState<'all' | ElementType>('all');
  const [selectedCharId, setSelectedCharId] = useState<string>(
    CHARACTERS[0]?.id ?? 'camellya',
  );
  const [editorSubTab, setEditorSubTab] = useState<
    'general' | 'gear' | 'skills' | 'teams' | 'json'
  >('general');
  const [draftChar, setDraftChar] = useState<any>(() =>
    JSON.parse(JSON.stringify(CHARACTERS[0] ?? createEmptyCharacter())),
  );
  const [draftCardUrl, setDraftCardUrl] = useState<string>('');
  const [draftIconUrl, setDraftIconUrl] = useState<string>('');
  const [draftSplashUrl, setDraftSplashUrl] = useState<string>('');
  const [draftTransforms, setDraftTransforms] = useState<CharacterArtTransforms>(
    () => JSON.parse(JSON.stringify(DEFAULT_ART_TRANSFORMS)),
  );
  const [rawJsonText, setRawJsonText] = useState<string>('');
  const [customTeamTagInput, setCustomTeamTagInput] = useState<string>('');

  const [serverEdits, setServerEdits] = useState<
    Record<string, Record<string, unknown>>
  >({});

  const [draftSource, setDraftSource] = useState<{ catalog: typeof catalog; id: string }>();
  if (draftSource?.catalog !== catalog || draftSource.id !== selectedCharId) {
    setDraftSource({ catalog, id: selectedCharId });
    const found = catalog.characters.find((character) => character.id === selectedCharId);
    if (found) {
      const { cloned, artBundle } = createEditorDraft(found);
      setDraftChar(cloned);
      setDraftCardUrl(artBundle.card);
      setDraftIconUrl(artBundle.icon);
      setDraftSplashUrl(artBundle.splash);
      setDraftTransforms(artBundle.transforms);
      setRawJsonText(JSON.stringify(cloned, null, 2));
    }
  }

  const customCharsList = catalog.custom;
  const localOverridesMap = catalog.overrides;

  const handleSaveEditedCharacter = async () => {
    setBusy(true);
    try {
      let toSave = draftChar;
      if (editorSubTab === 'json') {
        try {
          toSave = JSON.parse(rawJsonText) as any;
        } catch {
          notify('err', 'Ошибка синтаксиса в RAW JSON');
          setBusy(false);
          return;
        }
      }

      saveCharacterArtBundle(toSave.id, {
        card: draftCardUrl,
        icon: draftIconUrl,
        splash: draftSplashUrl,
        transforms: draftTransforms,
      });

      const fullPayload = {
        ...toSave,
        __cardImage: draftCardUrl,
        __iconImage: draftIconUrl,
        __splashImage: draftSplashUrl,
        __artTransforms: draftTransforms,
      };
      saveLocalCharOverride(toSave.id, fullPayload);

      const customList = getCustomCharacters();
      if (customList.some((c) => c.id === toSave.id)) {
        saveCustomCharacters(
          customList.map((c) => (c.id === toSave.id ? fullPayload : c)),
        );
      }

      if (token) {
        await apiSaveCharacterOverride(
          token,
          toSave.id,
          fullPayload as Record<string, unknown>,
        );
        setServerEdits((prev) => ({
          ...prev,
          [toSave.id]: fullPayload as Record<string, unknown>,
        }));
      }

      refreshCatalog();
      notify(
        'ok',
        `Все изменения для «${toSave.name}» успешно сохранены!`,
      );
    } catch (e: any) {
      notify('err', e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setBusy(false);
    }
  };

  const handleResetCharacter = async () => {
    if (
      !window.confirm(
        `Сбросить все изменения для «${draftChar.name}» (или удалить, если это новый персонаж)?`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      removeLocalCharOverride(selectedCharId);
      if (token) {
        await apiDeleteCharacterOverride(token, selectedCharId).catch(() => {});
      }
      setServerEdits((prev) => {
        const copy = { ...prev };
        delete copy[selectedCharId];
        return copy;
      });
      refreshCatalog();
      if (!CHARACTERS.some((c) => c.id === selectedCharId)) {
        setSelectedCharId(CHARACTERS[0]?.id ?? 'camellya');
      }
      notify('ok', 'Персонаж возвращён к исходному состоянию');
    } finally {
      setBusy(false);
    }
  };

  const moveTeamPriority = (idx: number, dir: -1 | 1) => {
    const list = Array.isArray(draftChar.teams) ? [...draftChar.teams] : [];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;
    const reindexed = list.map((t: any, i: number) => ({
      ...t,
      priority: i + 1,
    }));
    setDraftChar({ ...draftChar, teams: reindexed });
  };

  const filteredSidebarChars = useMemo(() => {
    const q = charSearch.trim().toLowerCase();
    return catalog.characters.filter((c) => {
      if (charElFilter !== 'all' && c.element !== charElFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [charSearch, charElFilter, catalog]);

  return {
    refreshCatalog,
    customCharsList,
    localOverridesMap,
    serverEdits,
    setServerEdits,
    charSearch,
    setCharSearch,
    charElFilter,
    setCharElFilter,
    selectedCharId,
    setSelectedCharId,
    editorSubTab,
    setEditorSubTab,
    draftChar,
    setDraftChar,
    draftCardUrl,
    setDraftCardUrl,
    draftIconUrl,
    setDraftIconUrl,
    draftSplashUrl,
    setDraftSplashUrl,
    draftTransforms,
    setDraftTransforms,
    rawJsonText,
    setRawJsonText,
    customTeamTagInput,
    setCustomTeamTagInput,
    handleSaveEditedCharacter,
    handleResetCharacter,
    moveTeamPriority,
    filteredSidebarChars,
  };
}

export type EditorModel = ReturnType<typeof useCharacterEditor>;

export type DraftFields = Pick<EditorModel, 'draftChar' | 'setDraftChar'>;
