import type { BestiaryEntry } from './api';
import { BUILTIN_MATERIALS, getBuiltinMaterialsAsEntries } from '../data/materialsCatalog';

/** Объединяет серверные записи Бестиария со встроенным каталогом без дублей. */
export function mergeBestiaryEntries(serverEntries: BestiaryEntry[]): BestiaryEntry[] {
  const builtin = getBuiltinMaterialsAsEntries();
  const existingKeys = new Set(
    serverEntries.map((e) => `${e.category.toLowerCase()}|${e.name.toLowerCase()}`),
  );
  const merged = [...serverEntries];
  for (const item of builtin) {
    const key = `${item.category.toLowerCase()}|${item.name.toLowerCase()}`;
    if (!existingKeys.has(key)) {
      merged.push(item);
    }
  }
  return merged;
}

/** Единая модель счётчиков Бестиария и синхронизации базового набора. */
export function getBestiaryCounts(serverEntries: BestiaryEntry[]) {
  const mergedEntries = mergeBestiaryEntries(serverEntries);
  const existingMaterialNames = new Set(
    serverEntries
      .filter((e) => e.category === 'Материалы')
      .map((e) => e.name.toLowerCase()),
  );
  const materialsCount = mergedEntries.filter((e) => e.category === 'Материалы').length;
  const pendingBuiltinMaterials = BUILTIN_MATERIALS.filter(
    (m) => !existingMaterialNames.has(m.name.toLowerCase()),
  );

  return {
    mergedEntries,
    totalCount: mergedEntries.length,
    materialsCount,
    builtinCount: BUILTIN_MATERIALS.length,
    pendingBuiltinCount: pendingBuiltinMaterials.length,
    pendingBuiltinMaterials,
  };
}
