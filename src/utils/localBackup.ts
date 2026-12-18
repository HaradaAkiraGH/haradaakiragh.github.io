const keys = {
  profile: 'ww_profile', profileCustom: 'ww_profile_custom_v2',
  mapCollected: 'ww_map_collected', settings: 'ww_settings',
} as const;
type Field = keyof typeof keys;
const fields = Object.keys(keys) as Field[];
const labels: Record<Field, string> = {
  profile: 'Профиль и ростер', profileCustom: 'Оформление профиля',
  mapCollected: 'Отметки карты', settings: 'Настройки',
};
const record = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isText = (v: unknown) => typeof v === 'string';
const isBool = (v: unknown) => typeof v === 'boolean';
type Rule = (v: unknown) => boolean;
const fieldsMatch = (obj: Record<string, unknown>, rules: Record<string, Rule>, partial = false) =>
  Object.entries(rules).every(([key, test]) => partial && !(key in obj) || test(obj[key]));
const validRoster = (v: unknown) => Array.isArray(v) && v.every(c => record(c) && fieldsMatch(c, {
  characterId: isText, level: finite, weapon: isText, echoSet: isText,
}));
const validators: Record<Field, Rule> = {
  profile: v => record(v) && fieldsMatch(v, { uid: isText, nickname: isText, unionLevel: finite, signature: isText, roster: validRoster }),
  profileCustom: v => record(v) && fieldsMatch(v, {
    username: isText, avatarUrl: isText, bannerUrl: isText, frameId: isText, titleId: isText,
    bio: isText, hoursSpent: finite, favoriteCharIds: strings,
  }, true),
  mapCollected: strings,
  settings: v => record(v) && fieldsMatch(v, { reduceMotion: isBool, showMetaBadge: isBool, palette: isText, wallpaper: isText }, true),
};
export interface BackupEntry { key: string; label: string; value: string }
export function makeBackup(storage: Pick<Storage, 'getItem'>) {
  return {
    ...Object.fromEntries(fields.map(field => [field, storage.getItem(keys[field])])),
    exportedAt: new Date().toISOString(),
  };
}
export function inspectBackup(text: string): BackupEntry[] {
  const snapshot: unknown = JSON.parse(text);
  if (!snapshot || Array.isArray(snapshot) || typeof snapshot !== 'object') throw new Error('Ожидался файл бэкапа Stellar Wiki.');
  const result: BackupEntry[] = [];
  for (const field of fields) {
    const value = (snapshot as Record<string, unknown>)[field];
    if (value == null) continue;
    try {
      if (typeof value !== 'string' || !validators[field](JSON.parse(value))) throw new Error();
    } catch { throw new Error('Не удалось проверить раздел «' + labels[field] + '». Ничего не изменено.'); }
    result.push({ key: keys[field], label: labels[field], value });
  }
  if (!result.length) throw new Error('В файле нет профиля, отметок карты или настроек.');
  return result;
}
export function restoreBackup(entries: readonly BackupEntry[], storage: Storage) {
  const previous = entries.map(({ key }) => storage.getItem(key));
  let index = 0;
  try {
    for (; index < entries.length; index++) storage.setItem(entries[index].key, entries[index].value);
  } catch {
    // Roll back successful writes, last first; missing keys are removed, not filled with null.
    for (let i = index - 1; i >= 0; i--) {
      const old = previous[i];
      if (old === null) storage.removeItem(entries[i].key);
      else storage.setItem(entries[i].key, old);
    }
    throw new Error('Не удалось записать бэкап. Проверьте свободное место в браузере.');
  }
}
