// Генератор билд-карточки в PNG (WuWa Flex Card) + шаринг билда по ссылке (/build/:code)
// Работает на чистом HTML5 Canvas без внешних зависимостей
import { useState } from 'react';
import { Share2, Download, Check, Sparkles, Sliders } from 'lucide-react';
import type { Character, PlayerProfile } from '../../data/types';
import { encodeBuild, parseBuildStat } from '../../utils/buildShare';
import { downloadBuildCard } from '../../utils/buildCard';
import { getCharacterResonanceChain } from '../../utils/pullMatch';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

const DEFAULT_PROFILE: PlayerProfile = {
  uid: '',
  nickname: 'Rover',
  unionLevel: 0,
  signature: '',
  roster: [],
};

export const BuildSharer = ({ character }: { character: Character }) => {
  const [profile] = useLocalStorage<PlayerProfile>('ww_profile', DEFAULT_PROFILE);

  const defaultWeapon = character.weapons?.[0]?.name ?? '';
  const defaultEcho = character.echoSets?.[0]?.name ?? '';

  const [level, setLevel] = useState(90);
  const [chain, setChain] = useState<number>(() => getCharacterResonanceChain(character.id) ?? 0);
  const [weapon, setWeapon] = useState(defaultWeapon);
  const [echoSet, setEchoSet] = useState(defaultEcho);
  const [critRate, setCritRate] = useState('74.5%');
  const [critDmg, setCritDmg] = useState('268.0%');
  const [atk, setAtk] = useState('2340');
  const [er, setEr] = useState('124.0%');
  const [note, setNote] = useState('Endgame сборка под закрытие Башни на 30★');

  const [copiedLink, setCopiedLink] = useState(false);
  const [generatingPng, setGeneratingPng] = useState(false);

  const [manualLink, setManualLink] = useState('');
  const [message, setMessage] = useState('');

  const copyShareLink = async () => {
    setCopiedLink(false);
    setManualLink('');
    setMessage('');
    if (!Number.isInteger(level) || level < 1 || level > 90) {
      setMessage('Укажите целый уровень от 1 до 90.');
      return;
    }
    try {
      const code = encodeBuild({
        c: character.id, w: weapon.trim() || 0, s: echoSet.trim() || 0,
        level, chain, note, flatAtk: true,
        cr: parseBuildStat(critRate), cd: parseBuildStat(critDmg),
        atk: parseBuildStat(atk), er: parseBuildStat(er),
      });
      const link = new URL(`${import.meta.env.BASE_URL}build/${code}`, location.origin);
      try {
        await navigator.clipboard.writeText(link.href);
      } catch {
        setManualLink(link.href);
        return;
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch (error) {
      setMessage(error instanceof RangeError
        ? error.message : 'Не удалось скопировать ссылку. Проверьте доступ к буферу обмена.');
    }
  };

  /* Генерация и скачивание PNG-карточки (1200x675) */
  const downloadPngCard = async () => {
    setMessage('');
    setGeneratingPng(true);
    try {
      await downloadBuildCard({ character, profile, level, chain, weapon, echoSet, critRate, critDmg, atk, er, note });
    } catch {
      setMessage('Не удалось создать PNG. Попробуйте ещё раз.');
    } finally {
      setGeneratingPng(false);
    }
  };

  return (
    <div className="spec-panel space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-extrabold text-ivory flex items-center gap-2">
            <Sparkles size={17} className="text-accent-light" />
            <span>Поделиться билдом</span>
          </h4>
          <p className="text-xs text-gray-300 mt-0.5">
            Настрой свои статы и скачай готовую карточку персонажа в PNG или поделись ссылкой
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadPngCard}
            disabled={generatingPng}
            className="ui-secondary focus-ring disabled:opacity-50"
          >
            <Download size={15} />
            <span>{generatingPng ? 'Рендерим PNG...' : 'Скачать PNG-карточку'}</span>
          </button>

          <button
            type="button"
            onClick={copyShareLink}
            className="ui-primary focus-ring"
          >
            {copiedLink ? (
              <>
                <Check size={15} className="text-bg" />
                <span className="text-bg">Ссылка скопирована!</span>
              </>
            ) : (
              <>
                <Share2 size={15} />
                <span>Скопировать ссылку</span>
              </>
            )}
          </button>
        </div>
      </div>
      {manualLink && <label className="block text-xs text-gray-300">Буфер обмена недоступен. Скопируйте ссылку вручную:
        <input readOnly value={manualLink} aria-label="Ссылка для копирования" className="mt-1 w-full"
          onFocus={event => event.currentTarget.select()} />
      </label>}
      {message && <p role="alert" className="text-sm text-rose-300">{message}</p>}

      {/* Настройки карточки */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1 flex items-center gap-1">
            <Sliders size={11} /> Уровень
          </span>
          <input
            type="number"
            min={1}
            max={90}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Цепь резонанса (S0–S6)</span>
          <select
            value={chain}
            onChange={(e) => setChain(Number(e.target.value))}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory font-bold"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((s) => (
              <option key={s} value={s}>
                S{s} {s === 0 ? '(Базовый)' : s === 6 ? '(Максимум)' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Оружие</span>
          <input
            type="text"
            value={weapon}
            onChange={(e) => setWeapon(e.target.value)}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Эхо-набор</span>
          <input
            type="text"
            value={echoSet}
            onChange={(e) => setEchoSet(e.target.value)}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Шанс крита</span>
          <input
            type="text"
            value={critRate}
            onChange={(e) => setCritRate(e.target.value)}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory font-mono"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Крит. урон</span>
          <input
            type="text"
            value={critDmg}
            onChange={(e) => setCritDmg(e.target.value)}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory font-mono"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Атака</span>
          <input
            type="text"
            value={atk}
            onChange={(e) => setAtk(e.target.value)}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory font-mono"
          />
        </label>

        <label className="block">
          <span className="block text-[11px] text-gray-300 mb-1">Восст. энергии</span>
          <input
            type="text"
            value={er}
            onChange={(e) => setEr(e.target.value)}
            className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory font-mono"
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-[11px] text-gray-300 mb-1">Комментарий к сборке</span>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full min-w-0 bg-bg-elevated border border-glass-border rounded-xl px-3 py-2 text-xs text-ivory"
        />
      </label>

      {/* Живое превью карточки на странице */}
      <div className="rounded-2xl overflow-hidden border border-white/15 bg-bg-elevated p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[200px,1fr] gap-5 items-center">
        <div className="relative h-56 md:h-full min-h-[210px] rounded-xl overflow-hidden border border-white/15">
          <ImagePlaceholder
            id={character.id}
            initials={character.name.slice(0, 2)}
            element={character.element}
            className="w-full h-full object-cover object-top"
          />
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-ivory text-bg text-xs font-black shadow">
            S{chain}
          </span>
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
            <p className="text-lg font-black text-white leading-tight">{character.name}</p>
            <p className="text-[11px] text-gray-300">Ур. {level}/90 · {character.role}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-3 break-words">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div>
              <p className="text-sm font-extrabold text-ivory">Ровер: {profile.nickname}</p>
              <p className="text-[11px] font-mono text-gray-300">
                UID: {profile.uid || '—'} · UL {profile.unionLevel || '—'}
              </p>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-accent-light">
              STELLAR WIKI CARD
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
              <span className="text-[10px] text-gray-300 uppercase block">Оружие</span>
              <strong className="text-white block mt-0.5">{weapon || 'Нет данных'}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
              <span className="text-[10px] text-gray-300 uppercase block">Эхо-набор</span>
              <strong className="text-white block mt-0.5">{echoSet || 'Нет данных'}</strong>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="p-2 rounded-xl bg-black/40 border border-white/10">
              <span className="text-[10px] text-gray-300 block">Шанс крита</span>
              <strong className="text-sm font-black text-accent-light">{critRate}</strong>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/10">
              <span className="text-[10px] text-gray-300 block">Крит. урон</span>
              <strong className="text-sm font-black text-accent-light">{critDmg}</strong>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/10">
              <span className="text-[10px] text-gray-300 block">Атака</span>
              <strong className="text-sm font-black text-white">{atk}</strong>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/10">
              <span className="text-[10px] text-gray-300 block">Восст. энергии</span>
              <strong className="text-sm font-black text-white">{er}</strong>
            </div>
          </div>

          {note && <p className="text-xs text-gray-300 italic">«{note}»</p>}
        </div>
      </div>
    </div>
  );
};