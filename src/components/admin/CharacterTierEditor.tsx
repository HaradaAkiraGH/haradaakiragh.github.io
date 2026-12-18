import { Sparkles } from 'lucide-react';
import type { PrydwenTier, PrydwenRoleCol } from '../../data/prydwenMeta';
import { PRYDWEN_TIERS, PRYDWEN_COLUMNS, PRYDWEN_MECHANIC_TAGS, inputCls, labelCls } from './editorOptions';
import type { DraftFields } from '../../hooks/admin/useCharacterEditor';

export function CharacterTierEditor({draftChar, setDraftChar}: DraftFields) {
  return (
<div className="p-5 rounded-2xl bg-black/45 border border-amber-400/25 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
            <Sparkles size={15} />
            <span>Позиция в Мете (Prydwen T0 — T3) и Боевые метки</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block">
            <span className={labelCls}>Ранг в Tower of Adversity</span>
            <select
              value={draftChar.prydwenMeta?.toa ?? 'T0.5'}
              onChange={(e) =>
                setDraftChar({
                  ...draftChar,
                  prydwenMeta: {
                    ...(draftChar.prydwenMeta ?? {}),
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
            <span className={labelCls}>Ранг в Whimpering Wastes</span>
            <select
              value={draftChar.prydwenMeta?.wastes ?? 'T0.5'}
              onChange={(e) =>
                setDraftChar({
                  ...draftChar,
                  prydwenMeta: {
                    ...(draftChar.prydwenMeta ?? {}),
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
            <span className={labelCls}>Колонка роли в тир-листе</span>
            <select
              value={draftChar.prydwenMeta?.column ?? 'Main DPS'}
              onChange={(e) =>
                setDraftChar({
                  ...draftChar,
                  prydwenMeta: {
                    ...(draftChar.prydwenMeta ?? {}),
                    column: e.target.value as PrydwenRoleCol,
                  },
                })
              }
              className={inputCls}
            >
              {PRYDWEN_COLUMNS.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <span className={labelCls}>
            Подписи механик под иконкой в тир-листе (кликни, чтобы включить/выключить)
          </span>
          <div className="flex flex-wrap gap-2 mt-1.5">
            {PRYDWEN_MECHANIC_TAGS.map((tag) => {
              const currentTags: string[] = Array.isArray(
                draftChar.prydwenMeta?.tags,
              )
                ? draftChar.prydwenMeta.tags
                : [];
              const active = currentTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const nextTags = active
                      ? currentTags.filter((x) => x !== tag)
                      : [...currentTags, tag];
                    setDraftChar({
                      ...draftChar,
                      prydwenMeta: {
                        ...(draftChar.prydwenMeta ?? {}),
                        tags: nextTags,
                      },
                    });
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase border transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-[#09090b] border-amber-300 shadow'
                      : 'bg-white/[0.04] text-gray-400 border-white/10 hover:text-white'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>
  );
}
