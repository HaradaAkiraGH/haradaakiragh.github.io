import { Sparkles } from 'lucide-react';
import { ELEMENTS, WEAPON_LABELS } from '../../utils/constants';
import type { ElementType, WeaponType, CharacterRole } from '../../data/types';
import type { PrydwenTier, PrydwenRoleCol } from '../../data/prydwenMeta';
import {
  ROLES,
  PRYDWEN_TIERS,
  PRYDWEN_COLUMNS,
  PRYDWEN_MECHANIC_TAGS,
  inputCls,
  labelCls,
} from './editorOptions';
import { ArtSlotUploader } from './ArtSlotUploader';
import type { DraftFields, EditorModel } from '../../hooks/admin/useCharacterEditor';

type Props = DraftFields & Pick<EditorModel,
  | 'draftCardUrl' | 'setDraftCardUrl'
  | 'draftIconUrl' | 'setDraftIconUrl'
  | 'draftSplashUrl' | 'setDraftSplashUrl'
  | 'draftTransforms' | 'setDraftTransforms'
>;

export function GeneralEditor({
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
}: Props) {
  return (
    <div className="space-y-6 animate-fade-in">
      <ArtSlotUploader
        cardUrl={draftCardUrl}
        iconUrl={draftIconUrl}
        splashUrl={draftSplashUrl}
        transforms={draftTransforms}
        onChangeCard={setDraftCardUrl}
        onChangeIcon={setDraftIconUrl}
        onChangeSplash={setDraftSplashUrl}
        onChangeTransforms={setDraftTransforms}
      />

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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/[0.08]">
        <label className="block">
          <span className={labelCls}>Имя персонажа</span>
          <input
            type="text"
            value={draftChar.name ?? ''}
            onChange={(e) =>
              setDraftChar({ ...draftChar, name: e.target.value })
            }
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Титул</span>
          <input
            type="text"
            value={draftChar.title ?? ''}
            onChange={(e) =>
              setDraftChar({ ...draftChar, title: e.target.value })
            }
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Патч / Дата релиза</span>
          <input
            type="text"
            value={draftChar.releaseDate ?? ''}
            onChange={(e) =>
              setDraftChar({ ...draftChar, releaseDate: e.target.value })
            }
            className={inputCls}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <label className="block">
          <span className={labelCls}>Стихия</span>
          <select
            value={draftChar.element}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                element: e.target.value as ElementType,
              })
            }
            className={inputCls}
          >
            {(Object.keys(ELEMENTS) as ElementType[]).map((el) => (
              <option key={el} value={el}>
                {ELEMENTS[el].label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelCls}>Оружие</span>
          <select
            value={draftChar.weapon}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                weapon: e.target.value as WeaponType,
              })
            }
            className={inputCls}
          >
            {(Object.keys(WEAPON_LABELS) as WeaponType[]).map((w) => (
              <option key={w} value={w}>
                {WEAPON_LABELS[w]}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelCls}>Роль в карточке</span>
          <select
            value={draftChar.role}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                role: e.target.value as CharacterRole,
              })
            }
            className={inputCls}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelCls}>Редкость</span>
          <select
            value={draftChar.rarity ?? 5}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                rarity: Number(e.target.value) as 4 | 5,
              })
            }
            className={inputCls}
          >
            <option value={5}>5★</option>
            <option value={4}>4★</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className={labelCls}>
          Лор и биография (отображается в верхнем облачке карточки персонажа и во вкладке «Лор»)
        </span>
        <textarea
          rows={4}
          value={draftChar.lore ?? ''}
          onChange={(e) =>
            setDraftChar({ ...draftChar, lore: e.target.value })
          }
          placeholder="Напиши описание и биографию резонатора..."
          className={inputCls}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className={labelCls}>
            Сильные стороны (каждая с новой строки)
          </span>
          <textarea
            rows={4}
            value={draftChar.strengths ? draftChar.strengths.join('\n') : ''}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                strengths: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className={labelCls}>
            Слабые стороны (каждая с новой строки)
          </span>
          <textarea
            rows={4}
            value={draftChar.weaknesses ? draftChar.weaknesses.join('\n') : ''}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                weaknesses: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={inputCls}
          />
        </label>
      </div>
    </div>
  );
}
