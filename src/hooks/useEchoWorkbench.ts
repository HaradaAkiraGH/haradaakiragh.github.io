import { resolveEchoMain } from '../utils/echoElements';
import { useMemo, useState } from 'react';
import { CHARACTERS, getCharacterById } from '../data/characters';
import { useLocalStorage } from './useLocalStorage';
import type { StatOption } from '../components/calculator/StatSelect';
import { evaluateMainStat, getEchoCharacterProfile } from '../utils/echoProfiles';
import { compareEchoes, serializeSnapshotKey, type EchoSnapshot } from '../utils/echoCompare';
import {
  DEFAULT_SLOTS,
  MAIN_STATS_BY_COST,
  SUBSTAT_MAP,
  buildWeightsForCharacter,
  evaluateEcho,
  formatMainStatLabel,
  makePresetSlots,
  pickMainStatForCost,
  snapRollValue,
  summarizeLoadout,
  type SavedEchoItem,
  type SubstatSlot,
  type WeaponStatChoice,
} from '../utils/echoScore';

export function useEchoWorkbench() {
  const [selectedCharId, setSelectedCharId] = useState('camellya');
  const [echoCost, setEchoCost] = useState<4 | 3 | 1>(4);
  const [mainStat, setMainStat] = useState<string>(MAIN_STATS_BY_COST[4][0]);
  const [slots, setSlots] = useState<SubstatSlot[]>(DEFAULT_SLOTS);
  const [setName, setSetName] = useState('');
  const [echoDirty, setEchoDirty] = useState(false);

  const [savedEchoes, setSavedEchoes] = useLocalStorage<SavedEchoItem[]>('ww_saved_echoes_v1', []);
  const [loadoutsByChar, setLoadoutsByChar] = useLocalStorage<Record<string, string[]>>('ww_echo_loadouts_v1', {});
  const [storedPast, setPastEcho] = useLocalStorage<EchoSnapshot | null>('ww_echo_compare_past_v1', null);
  const [weaponChoice, setWeaponChoice] = useLocalStorage<WeaponStatChoice>('ww_echo_weapon_stat_v1', 'auto');

  const selectedChar = useMemo(
    () => getCharacterById(selectedCharId) ?? CHARACTERS[0],
    [selectedCharId],
  );
  const pastEcho = useMemo(() => storedPast && ({ ...storedPast,
    mainStat: resolveEchoMain(storedPast.mainStat, storedPast.cost,
      getCharacterById(storedPast.sourceCharId ?? '')?.element ?? selectedChar.element),
  }), [storedPast, selectedChar.element]);
  const profile = useMemo(() => getEchoCharacterProfile(selectedChar, weaponChoice), [selectedChar, weaponChoice]);
  const weights = useMemo(() => buildWeightsForCharacter(profile), [profile]);

  const validMainStats = MAIN_STATS_BY_COST[echoCost];
  const currentMain = resolveEchoMain(mainStat, echoCost, selectedChar.element);
  const resolvedMainStat = validMainStats.includes(currentMain) ? currentMain : validMainStats[0];

  const mainStatOptions: StatOption[] = useMemo(
    () =>
      validMainStats.map((stat) => {
        const verdict = evaluateMainStat(profile, echoCost, stat, selectedChar.role, selectedChar.element);
        return {
          value: stat,
          label: formatMainStatLabel(stat, selectedChar.element),
          tag: verdict.tier === 'optimal' ? 'BiS' : verdict.tier === 'acceptable' ? 'Ок' : undefined,
          tagTone: verdict.tier === 'optimal' ? 'best' : 'useful',
        };
      }),
    [echoCost, profile, selectedChar.element, selectedChar.role, validMainStats],
  );

  const evaluation = useMemo(
    () => evaluateEcho(slots, selectedChar, echoCost, resolvedMainStat, weaponChoice),
    [slots, selectedChar, echoCost, resolvedMainStat, weaponChoice],
  );

  const currentLoadoutIds = useMemo(() => loadoutsByChar[selectedChar.id] ?? [], [loadoutsByChar, selectedChar.id]);
  const currentLoadoutItems = useMemo(
    () => currentLoadoutIds.map((id) => savedEchoes.find((x) => x.id === id)).filter(Boolean) as SavedEchoItem[],
    [currentLoadoutIds, savedEchoes],
  );
  const loadoutSummary = useMemo(
    () => summarizeLoadout(currentLoadoutItems, selectedChar),
    [currentLoadoutItems, selectedChar],
  );

  const currentSnapshot: EchoSnapshot = useMemo(
    () => ({
      sourceCharId: selectedChar.id,
      cost: echoCost, setName,
      mainStat: resolvedMainStat,
      slots: slots.map((s) => ({ ...s })),
    }),
    [echoCost, resolvedMainStat, selectedChar.id, slots, setName],
  );
  const comparison = useMemo(
    () => (pastEcho ? compareEchoes(pastEcho, currentSnapshot, selectedChar, weaponChoice) : null),
    [currentSnapshot, pastEcho, selectedChar, weaponChoice],
  );
  const compareIdentical = useMemo(
    () => (pastEcho ? serializeSnapshotKey(pastEcho) === serializeSnapshotKey(currentSnapshot) : false),
    [currentSnapshot, pastEcho],
  );

  const handleCharChange = (nextId: string) => {
    setSelectedCharId(nextId);
    if (!echoDirty) setSetName('');
    const nextChar = getCharacterById(nextId);
    if (!echoDirty && nextChar) {
      const nextProfile = getEchoCharacterProfile(nextChar, weaponChoice);
      setSlots(makePresetSlots(nextChar, 'good', weaponChoice));
      if (echoCost === 4) {
        setMainStat(nextProfile.recommendedCost4[0]);
      }
    }
  };

  const handleCostChange = (cost: 4 | 3 | 1) => {
    setEchoCost(cost);
    if (cost === 4 && !echoDirty) {
      setMainStat(profile.recommendedCost4[0]);
      return;
    }
    setMainStat((prev) => pickMainStatForCost(cost, prev, profile));
  };

  const updateSlotStat = (idx: number, nextStatId: string) => {
    const def = SUBSTAT_MAP.get(nextStatId);
    if (!def) return;
    setEchoDirty(true);
    setSlots((prev) => {
      const existingIdx = prev.findIndex((slot, i) => i !== idx && slot.statId === nextStatId);
      if (existingIdx !== -1) {
        const next = [...prev];
        const current = next[idx];
        next[idx] = next[existingIdx];
        next[existingIdx] = current;
        return next;
      }
      return prev.map((item, i) => (i === idx ? { statId: def.id, value: def.rolls[def.defaultIdx] } : item));
    });
  };

  const updateSlotValue = (idx: number, nextVal: number) => {
    setEchoDirty(true);
    setSlots((prev) => prev.map((item, i) => (i === idx ? { ...item, value: snapRollValue(item.statId, nextVal) } : item)));
  };

  const applyPreset = (tier: 'ideal' | 'good' | 'mid') => {
    setEchoDirty(false);
    setSlots(makePresetSlots(selectedChar, tier, weaponChoice));
  };

  const handleMainStatChange = (nextMain: string) => {
    setEchoDirty(true);
    setMainStat(nextMain);
  };

  const buildSavedItem = (): SavedEchoItem => ({
    id: `${Date.now()}`,
    charId: selectedChar.id, setName,
    cost: echoCost,
    mainStat: resolvedMainStat,
    slots: slots.map((s) => ({ ...s })),
    score: evaluation.score,
    cv: evaluation.cv,
    grade: evaluation.grade,
  });

  const findMatchingSaved = () => {
    const slotKey = slots.map((s) => `${s.statId}:${s.value}`).join('|');
    return savedEchoes.find(
      (item) =>
        item.charId === selectedChar.id && (item.setName ?? '') === setName &&
        item.cost === echoCost &&
        resolveEchoMain(item.mainStat, item.cost, getCharacterById(item.charId)?.element ?? selectedChar.element) === resolvedMainStat &&
        (item.slots ?? []).map((s) => `${s.statId}:${s.value}`).join('|') === slotKey,
    );
  };

  const handleSaveEcho = () => {
    const existing = findMatchingSaved();
    if (existing) return existing;
    const item = buildSavedItem();
    setSavedEchoes([item, ...savedEchoes.slice(0, 19)]);
    return item;
  };

  const handleAddToLoadout = () => {
    const existing = findMatchingSaved();
    const item = existing ?? buildSavedItem();
    if (!existing) {
      setSavedEchoes([item, ...savedEchoes.slice(0, 19)]);
    }
    if (currentLoadoutIds.includes(item.id)) return;
    setLoadoutsByChar({
      ...loadoutsByChar,
      [selectedChar.id]: [...currentLoadoutIds.slice(0, 4), item.id],
    });
  };

  const handleToggleLoadout = (id: string) => {
    const exists = currentLoadoutIds.includes(id);
    const next = exists ? currentLoadoutIds.filter((x) => x !== id) : [...currentLoadoutIds.slice(0, 4), id];
    setLoadoutsByChar({ ...loadoutsByChar, [selectedChar.id]: next });
  };

  const handleLoadEcho = (item: SavedEchoItem) => {
    if (getCharacterById(item.charId)) setSelectedCharId(item.charId);
    setSetName(item.setName ?? '');
    setEchoCost(item.cost);
    setMainStat(resolveEchoMain(item.mainStat, item.cost, getCharacterById(item.charId)?.element ?? selectedChar.element));
    if (item.slots?.length === 5) {
      setEchoDirty(true);
      setSlots(item.slots.map((s) => ({ statId: s.statId, value: snapRollValue(s.statId, s.value) })));
    }
  };

  const handleRemoveEcho = (id: string) => {
    setSavedEchoes(savedEchoes.filter((x) => x.id !== id));
    const cleaned: Record<string, string[]> = {};
    for (const [k, list] of Object.entries(loadoutsByChar)) {
      cleaned[k] = list.filter((x) => x !== id);
    }
    setLoadoutsByChar(cleaned);
    if (pastEcho?.id === id) setPastEcho({ ...pastEcho, id: undefined });
  };

  const handlePinCurrentAsPast = () => setPastEcho({ ...currentSnapshot });

  const handlePinShelfAsPast = (item: SavedEchoItem) => {
    setPastEcho({
      id: item.id,
      sourceCharId: item.charId, setName: item.setName,
      cost: item.cost,
      mainStat: resolveEchoMain(item.mainStat, item.cost, getCharacterById(item.charId)?.element ?? selectedChar.element),
      slots:
        item.slots?.length === 5
          ? item.slots.map((s) => ({ statId: s.statId, value: snapRollValue(s.statId, s.value) }))
          : DEFAULT_SLOTS.map((s) => ({ ...s })),
    });
  };

  const handleSwapPastAndCurrent = () => {
    if (!pastEcho) return;
    const prevPast = pastEcho;
    setPastEcho({ ...currentSnapshot });
    setEchoDirty(true);
    setSetName(prevPast.setName ?? '');
    setEchoCost(prevPast.cost);
    setMainStat(prevPast.mainStat);
    setSlots(prevPast.slots.map((s) => ({ statId: s.statId, value: snapRollValue(s.statId, s.value) })));
  };

  const clearPastEcho = () => setPastEcho(null);

  return {
    selectedChar,
    selectedCharId,
    setName, setSetName: (name: string) => { setSetName(name); setEchoDirty(true); },
    profile,
    weights,
    echoCost,
    resolvedMainStat,
    setMainStat: handleMainStatChange,
    weaponChoice,
    setWeaponChoice,
    mainStatOptions,
    slots,
    evaluation,
    savedEchoes,
    currentLoadoutIds,
    currentLoadoutItems,
    loadoutSummary,
    pastEcho,
    currentSnapshot,
    comparison,
    compareIdentical,
    handleCharChange,
    handleCostChange,
    updateSlotStat,
    updateSlotValue,
    applyPreset,
    handleSaveEcho,
    handleAddToLoadout,
    handleToggleLoadout,
    handleLoadEcho,
    handleRemoveEcho,
    handlePinCurrentAsPast,
    handlePinShelfAsPast,
    handleSwapPastAndCurrent,
    clearPastEcho,
  };
}
