export interface SharedBuild {
  c: string;
  w: number | string; // индекс или название оружия
  s: number | string; // индекс или название набора Эхо
  cr: number;
  cd: number;
  atk: number;
  flatAtk?: boolean; // старый калькулятор передавал бонус %, карточка — абсолютную атаку
  chain?: number;
  level?: number;
  er?: number;
  note?: string;
}

export function parseBuildStat(value: unknown): number {
  if (typeof value === 'string' && /^\d+(?:[.,]\d+)?%?$/.test(value.trim())) {
    value = Number(value.trim().replace('%', '').replace(',', '.'));
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError('Проверьте значения характеристик');
  }
  return value;
}

function equipment(value: unknown) {
  if (typeof value === 'string' && value.trim() && !/^\d+$/.test(value)) return value.trim();
  const index = parseBuildStat(value);
  if (!Number.isSafeInteger(index)) throw new Error('Неверный индекс');
  return index;
}

export function encodeBuild(build: SharedBuild): string {
  const bytes = new TextEncoder().encode(JSON.stringify(build));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBuild(code: string): SharedBuild | null {
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const c = obj.c ?? obj.characterId;
    if (typeof c !== 'string' || !c.trim()) return null;

    // В ранних карточках s означало цепь, а e — набор. В ссылках с индексами s всегда набор.
    const echo = obj.echoSet ?? obj.e;
    const chain = obj.chain ?? (echo != null ? obj.s : undefined);
    const level = obj.level ?? obj.l;
    const note = obj.note ?? obj.n;
    if (chain != null && (!Number.isInteger(chain) || chain < 0 || chain > 6)) return null;
    if (level != null && (!Number.isInteger(level) || level < 1 || level > 90)) return null;
    if (note != null && typeof note !== 'string') return null;
    return {
      c,
      w: equipment(obj.weapon ?? obj.w ?? 0),
      s: equipment(echo ?? obj.s ?? 0),
      cr: parseBuildStat(obj.cr),
      cd: parseBuildStat(obj.cd),
      atk: parseBuildStat(obj.atk),
      flatAtk: obj.flatAtk === true || echo != null,
      er: obj.er == null ? undefined : parseBuildStat(obj.er),
      level, chain, note,
    };
  } catch {
    return null;
  }
}
