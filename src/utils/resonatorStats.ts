import { LEVEL_CHECKPOINTS, type ResonatorReference } from '../data/resonatorReference';

type Row = [number, number, number];
export type StatOverrides = Partial<Record<'hp' | 'atk' | 'def' | 'energyRegen', number | string>>;

function valid(value: unknown): number | undefined {
  if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function previewBaseStats(reference: ResonatorReference | undefined, custom: StatOverrides | undefined,
  level: number, afterAscension: boolean) {
  const match = LEVEL_CHECKPOINTS.flatMap(([lv], i) => lv === level ? [i] : []);
  const index = afterAscension ? match.at(-1) : match[0];
  let values: Row | undefined;
  let estimated = false;
  let rank: number | undefined;
  if (reference) {
    if (index != null) {
      values = reference.base[index];
      rank = LEVEL_CHECKPOINTS[index][1];
    } else {
      const high = LEVEL_CHECKPOINTS.findIndex(([lv]) => lv > level);
      if (high > 0) {
        const [start, asc] = LEVEL_CHECKPOINTS[high - 1];
        const [end] = LEVEL_CHECKPOINTS[high];
        const mix = (level - start) / (end - start);
        const lowRow = reference.base[high - 1];
        values = lowRow.map((v, i) => Math.round(v + (reference.base[high][i] - v) * mix)) as Row;
        estimated = true;
        rank = asc;
      }
    }
  }
  const numbers = (['hp', 'atk', 'def'] as const).map((key, i) => {
    const override = valid(custom?.[key]);
    if (override == null) return values?.[i];
    if (level === 90) return override;
    if (!values || !reference) return undefined;
    const maxLevel = reference.base.at(-1)?.[i] ?? 0;
    // В некоторых строках клиента базовое значение равно нулю: масштаб неизвестен.
    if (maxLevel <= 0) return override === 0 ? 0 : undefined;
    estimated = true;
    return Math.round(override * values[i] / maxLevel);
  });
  return { numbers, er: valid(custom?.energyRegen) ?? reference?.er,
    estimated, hasStages: Boolean(reference) && match.length === 2, rank };
}
