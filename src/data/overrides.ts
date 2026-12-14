import { apiGetCharacterOverrides } from '../utils/api';

type Patch = Record<string, unknown>;
type OverrideMap = Record<string, Patch>;
interface OverrideRow {
  characterId?: string;
  character_id?: string;
  id?: string;
  data?: Patch;
  patch?: Patch;
}

// Один адаптер для первоначальной загрузки и повторного чтения из редактора.
export async function loadCharacterOverrides(): Promise<OverrideMap> {
  const response: { overrides?: OverrideRow[]; edits?: OverrideMap } = await apiGetCharacterOverrides();
  if (!Array.isArray(response.overrides)) return response.edits ?? {};

  const map: OverrideMap = {};
  for (const row of response.overrides) {
    const id = row?.characterId || row?.character_id || row?.id;
    const patch = row?.data || row?.patch || { ...row };
    if (id && typeof patch === 'object' && !Array.isArray(patch)) map[id] = patch;
  }
  return map;
}
