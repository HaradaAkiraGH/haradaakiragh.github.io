import type { PrydwenTier } from '../../data/prydwenMeta';
import { PRYDWEN_TIERS, inputCls, labelCls } from './editorOptions';
import type { CreationModel } from '../../hooks/admin/useCharacterCreation';

export function CreateCharacterStats({newChar,setNewChar}: Pick<CreationModel,'newChar'|'setNewChar'>) {
  return <>
<div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          <label className="block">
            <span className={labelCls}>Мета ToA (T0–T3)</span>
            <select
              value={newChar.prydwenMeta?.toa ?? 'T0'}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  prydwenMeta: {
                    ...newChar.prydwenMeta,
                    toa: e.target.value as PrydwenTier,
                  },
                })
              }
              className={inputCls}
            >
              {PRYDWEN_TIERS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>Мета Wastes (T0–T3)</span>
            <select
              value={newChar.prydwenMeta?.wastes ?? 'T0'}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  prydwenMeta: {
                    ...newChar.prydwenMeta,
                    wastes: e.target.value as PrydwenTier,
                  },
                })
              }
              className={inputCls}
            >
              {PRYDWEN_TIERS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelCls}>HP (Ур. 90)</span>
            <input
              type="number"
              value={newChar.stats.hp}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  stats: { ...newChar.stats, hp: Number(e.target.value) },
                })
              }
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>ATK (Ур. 90)</span>
            <input
              type="number"
              value={newChar.stats.atk}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  stats: { ...newChar.stats, atk: Number(e.target.value) },
                })
              }
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>DEF (Ур. 90)</span>
            <input
              type="number"
              value={newChar.stats.def}
              onChange={(e) =>
                setNewChar({
                  ...newChar,
                  stats: { ...newChar.stats, def: Number(e.target.value) },
                })
              }
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>Патч / Дата</span>
            <input
              type="text"
              value={newChar.releaseDate ?? ''}
              onChange={(e) =>
                setNewChar({ ...newChar, releaseDate: e.target.value })
              }
              placeholder="2026-10 (3.7)"
              className={inputCls}
            />
          </label>
        </div>

        <label className="block">
          <span className={labelCls}>Лор и биография резонатора</span>
          <textarea
            rows={4}
            value={newChar.lore}
            onChange={(e) => setNewChar({ ...newChar, lore: e.target.value })}
            className={inputCls}
          />
        </label>
  </>;
}
