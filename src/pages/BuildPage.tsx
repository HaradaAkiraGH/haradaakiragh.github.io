// Публичная страница билда по ссылке /build/<code> (без логина)
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Share2, Check, Backpack, AlertTriangle } from 'lucide-react';
import { decodeBuild } from '../utils/buildShare';
import { getCharacterById } from '../data/characters';
import { ImagePlaceholder } from '../components/ui/ImagePlaceholder';
import { ELEMENTS, WEAPON_ICONS } from '../utils/constants';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import '../components/characters/publicBuild.css';
import { BackgroundFX } from '../components/layout/BackgroundFX';

export const BuildPage = () => {
  const code = useParams()['*'];
  const build = useMemo(() => code ? decodeBuild(code) : null, [code]);
  const char = build ? getCharacterById(build.c) : undefined;
  const [copied, setCopied] = useState(false);

  const [manualCopy, setManualCopy] = useState(false);
  const el = char ? ELEMENTS[char.element] : ELEMENTS.Spectro;

  useDocumentMeta({
    title: char ? `Билд ${char.name}` : 'Билд',
    description: char
      ? `Готовый билд для ${char.name}: оружие, эхо-набор и целевые статы. Открой в Stellar Wiki.`
      : 'Ссылка на билд недействительна.',
    path: code ? `/build/${code}` : '/build',
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      setManualCopy(true);
      return;
    }
    setManualCopy(false);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!build || !char) {
    return (
      <div className="stellar-ui relative min-h-screen flex items-center justify-center p-4">
        <BackgroundFX />
        <div className="relative glass-panel p-8 max-w-md text-center animate-slide-up">
          <AlertTriangle size={36} className="text-red-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-ivory">Не удалось открыть билд</h1>
          <p className="text-gray-400 text-sm mt-2">Код повреждён или устарел. Загляни в каталог и собери билд заново.</p>
          <Link to="/characters" className="ui-primary mt-5 text-sm">
            <ArrowLeft size={16} /> К персонажам
          </Link>
        </div>
      </div>
    );
  }

  const weapon = typeof build.w === 'number' ? char.weapons[build.w] : char.weapons.find((w) => w.name === build.w);
  const set = typeof build.s === 'number' ? char.echoSets[build.s] : char.echoSets.find((s) => s.name === build.s);

  return (
    <div className="stellar-ui relative min-h-screen flex items-center justify-center p-4">
      <BackgroundFX />
      <div className="relative w-full max-w-2xl glass-panel public-build-card p-6 md:p-8 animate-slide-up">
        <div className="flex items-center gap-4 mb-6">
          <ImagePlaceholder id={char.id} initials={char.name.slice(0, 2)} element={char.element} className="w-20 aspect-[3/4] rounded-xl border border-glass-border shadow-glow" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest uppercase text-accent-light mb-1">Архив сборок · Stellar Wiki</p>
            <h1 className="text-3xl font-bold text-ivory leading-tight">{char.name}</h1>
            <p className="text-sm mt-0.5 flex items-center gap-1.5 text-gray-400">
              <img src={el.icon} alt="" className="w-4 h-4" draggable={false} /> {el.label} · {char.role}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          <div className="p-4 rounded-xl bg-glass border border-glass-border">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
              <img src={WEAPON_ICONS[char.weapon]} alt="" className="w-4 h-4" draggable={false} /> Оружие
            </p>
            <p className="font-semibold text-ivory break-words">{typeof build.w === 'string' ? build.w : weapon?.name ?? 'Нет данных'}</p>
            {weapon && <p className="text-xs text-gray-400 mt-1">{weapon.type === 'Signature' ? 'Сигнатурное' : 'Альтернатива'} · рейтинг {weapon.rating}%</p>}
          </div>
          <div className="p-4 rounded-xl bg-glass border border-glass-border">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-2">
              <Backpack size={12} /> Эхо-набор
            </p>
            <p className="font-semibold text-ivory break-words">{typeof build.s === 'string' ? build.s : set?.name ?? 'Нет данных'}</p>
            {set?.cost4 && <p className="text-xs text-gray-400 mt-1">Главное эхо: {set.cost4}</p>}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-3 rounded-xl bg-bg-secondary/70 border border-glass-border text-center">
            <p className="text-base sm:text-lg font-bold text-accent-light tabular-nums break-words">{build.cr}%</p>
            <p className="text-[10px] text-gray-400">Шанс крита</p>
          </div>
          <div className="p-3 rounded-xl bg-bg-secondary/70 border border-glass-border text-center">
            <p className="text-base sm:text-lg font-bold text-accent-light tabular-nums break-words">{build.cd}%</p>
            <p className="text-[10px] text-gray-400">Крит. урон</p>
          </div>
          <div className="p-3 rounded-xl bg-bg-secondary/70 border border-glass-border text-center">
            <p className="text-base sm:text-lg font-bold text-accent-light tabular-nums break-words">{build.flatAtk ? build.atk : `+${build.atk}%`}</p>
            <p className="text-[10px] text-gray-400">Атака</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 text-sm text-gray-300 mb-4">
          {build.level != null && <span>Уровень {build.level}</span>}
          {build.chain != null && <span>Цепь S{build.chain}</span>}
          {build.er != null && <span>Восстановление энергии {build.er}%</span>}
        </div>
        {build.note && <p className="text-sm text-ivory mb-5 break-words">{build.note}</p>}

        <div className="flex flex-wrap gap-3">
          <button
            onClick={copy}
            className="ui-primary text-sm"
          >
            {copied ? <Check size={15} /> : <Share2 size={15} />}
            {copied ? 'Скопировано!' : 'Поделиться дальше'}
          </button>
          <Link to={`/characters/${char.id}`} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-glass border border-glass-border text-sm text-ivory hover:border-accent/40 transition-colors focus-ring">
            Страница персонажа
          </Link>
          <Link to="/home" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-glass border border-glass-border text-sm text-gray-300 hover:text-ivory hover:border-accent/40 transition-colors focus-ring">
            В вики
          </Link>
        </div>
        {manualCopy && <label className="block mt-4 text-xs text-gray-300">Скопируйте ссылку вручную
          <input className="mt-1 w-full" aria-label="Ссылка на этот билд" readOnly value={window.location.href}
            onFocus={event => event.currentTarget.select()} />
        </label>}
      </div>
    </div>
  );
};