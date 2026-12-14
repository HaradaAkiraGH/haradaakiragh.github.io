import type { Dispatch, SetStateAction } from 'react';
import { Pencil, Tag, Trash2, X } from 'lucide-react';
import type { BestiaryEntry } from '../../utils/api';
import { Modal, ModalPanel } from '../ui/Modal';
import { BestiaryItemIcon } from './BestiaryItemIcon';
import { entryToForm, type FormState } from './entryForm';

interface Props {
  detail: BestiaryEntry | null;
  setDetail: (entry: BestiaryEntry | null) => void;
  form: FormState | null;
  setForm: Dispatch<SetStateAction<FormState | null>>;
  isAdmin: boolean;
  busy: boolean;
  msg: string | null;
  removeEntry: (id: number) => void;
  saveForm: () => void;
}

const inputClass =
  'w-full bg-bg-secondary border border-glass-border rounded-xl px-3.5 py-2.5 text-sm text-ivory focus-ring';
const labelClass = 'block text-xs font-bold text-gray-300 mb-1.5';

export function BestiaryDialogs({
  detail, setDetail, form, setForm, isAdmin, busy, msg, removeEntry, saveForm,
}: Props) {
  const setProp = (i: number, patch: Partial<FormState['props'][number]>) =>
    setForm((f) =>
      f ? { ...f, props: f.props.map((p, j) => (j === i ? { ...p, ...patch } : p)) } : f,
    );

  const detailTags = detail?.tags
    ? detail.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];
  const detailProps = Object.entries(detail?.props ?? {});

  return (
    <>
      {detail && (
        <Modal
          label={`Карточка Бестиария: ${detail.name}`}
          onClose={() => setDetail(null)}
          className="z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <ModalPanel className="glass-panel w-full max-w-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto space-y-5">
            <div className="flex items-start gap-4">
              <BestiaryItemIcon entry={detail} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-glass-border text-ivory text-[11px] font-bold uppercase tracking-wider">
                    {detail.category}
                  </span>
                  {detail.rarity !== null && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold">
                      {'★'.repeat(detail.rarity)}
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-ivory leading-snug">
                  {detail.name}
                </h3>
                {detailTags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <Tag size={12} className="text-[#e0b892] shrink-0" />
                    {detailTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md border border-glass-border bg-white/[0.04] text-[11px] text-gray-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                aria-label="Закрыть описание предмета"
                onClick={() => setDetail(null)}
                className="p-2 rounded-xl bg-white/[0.05] text-gray-400 hover:text-ivory focus-ring"
              >
                <X size={18} />
              </button>
            </div>

            {detail.description && (
              <p className="text-sm text-gray-200 leading-relaxed bg-white/[0.03] border border-glass-border rounded-2xl p-4">
                {detail.description}
              </p>
            )}

            {detailProps.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailProps.map(([k, v], idx) => {
                  const isOddLast = detailProps.length % 2 === 1 && idx === detailProps.length - 1;
                  return (
                    <div
                      key={k}
                      className={`p-3.5 rounded-2xl bg-bg-secondary/90 border border-glass-border ${isOddLast ? 'sm:col-span-2' : ''}`}
                    >
                      <span className="block ui-label uppercase">
                        {k}
                      </span>
                      <span className="block text-sm font-semibold text-ivory mt-1">
                        {String(v)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {isAdmin && (
              <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setForm(entryToForm(detail));
                    setDetail(null);
                  }}
                  className="ui-secondary min-h-9 px-4 text-xs"
                >
                  <Pencil size={14} />
                  <span>Изменить</span>
                </button>
                {detail.id < 9000 && (
                  <button
                    type="button"
                    onClick={() => removeEntry(detail.id)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-bold text-rose-300"
                  >
                    <Trash2 size={14} />
                    <span>Удалить</span>
                  </button>
                )}
              </div>
            )}
          </ModalPanel>
        </Modal>
      )}

      {form && (
        <Modal
          label={form.id === null ? 'Новая запись Бестиария' : 'Редактировать запись'}
          onClose={() => setForm(null)}
          className="z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <ModalPanel className="glass-panel w-full max-w-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-ivory">
                      {form.id === null ? 'Новая запись Бестиария' : 'Редактировать запись'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setForm(null)}
                      aria-label="Закрыть редактор"
                      className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-ivory focus-ring"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {msg && (
                    <p className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
                      {msg}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className={labelClass}>Категория</span>
                      <input
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>Название</span>
                      <input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className={labelClass}>Редкость</span>
                      <select
                        value={form.rarity}
                        onChange={(e) => setForm({ ...form, rarity: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">Без редкости</option>
                        <option value="2">2★ (Зелёный)</option>
                        <option value="3">3★ (Синий)</option>
                        <option value="4">4★ (Фиолетовый)</option>
                        <option value="5">5★ (Золотой)</option>
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className={labelClass}>URL иконки / картинки</span>
                      <input
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className={labelClass}>Описание</span>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className={inputClass}
                    />
                  </label>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={labelClass}>Характеристики</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, props: [...form.props, { k: '', v: '' }] })
                        }
                        className="text-xs font-bold text-accent-light hover:underline"
                      >
                        + Добавить свойство
                      </button>
                    </div>
                    {form.props.map((p, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          value={p.k}
                          onChange={(e) => setProp(idx, { k: e.target.value })}
                          placeholder="Свойство"
                          className={inputClass}
                        />
                        <input
                          value={p.v}
                          onChange={(e) => setProp(idx, { v: e.target.value })}
                          placeholder="Значение"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              props: form.props.filter((_, j) => j !== idx),
                            })
                          }
                          className="p-2 text-gray-500 hover:text-rose-400"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <label className="block">
                    <span className={labelClass}>Теги</span>
                    <input
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className={inputClass}
                    />
                  </label>

                  <div className="flex justify-end gap-2.5 pt-3">
                    <button
                      type="button"
                      onClick={() => setForm(null)}
                      className="ui-secondary min-h-9 px-4 text-xs"
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={saveForm}
                      disabled={busy}
                      className="ui-primary min-h-9 px-5 text-xs"
                    >
                      {busy ? 'Сохранение...' : 'Сохранить'}
                    </button>
                  </div>
          </ModalPanel>
        </Modal>
      )}
    </>
  );
}
