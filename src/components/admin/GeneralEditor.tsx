import { CharacterTierEditor } from './CharacterTierEditor';
import { ELEMENTS, WEAPON_LABELS } from '../../utils/constants';
import type { ElementType, WeaponType, CharacterRole } from '../../data/types';
import {
  ROLES,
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

      <CharacterTierEditor draftChar={draftChar} setDraftChar={setDraftChar} />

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
