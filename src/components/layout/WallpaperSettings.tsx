import { WALLPAPERS, type WallpaperId } from '../../utils/wallpaper';

export function WallpaperSettings({ value, onChange }: { value: WallpaperId; onChange: (value: WallpaperId) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-ivory">Обои Соларис-3</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(WALLPAPERS) as WallpaperId[]).map(id => (
          <label key={id} className="wallpaper-option" data-selected={id === value} data-scene={id}>
            <input className="sr-only" type="radio" name="wallpaper" value={id}
              checked={id === value} onChange={() => onChange(id)} />
            <span className="wallpaper-swatch" aria-hidden="true" />
            <span className="min-w-0">
              <strong className="block text-xs leading-snug">{WALLPAPERS[id].label}</strong>
              <span className="mt-1 block text-[11px] leading-snug text-gray-300">{WALLPAPERS[id].hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
