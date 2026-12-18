import { CHARACTERS } from '../../data/characters';
import { ELEMENTS, WEAPON_LABELS } from '../../utils/constants';

const routes = [
  ['/characters', 'Каталог персонажей', 'Резонаторы и сборки'],
  ['/bestiary', 'Бестиарий Соларис-3', 'Оружие, Эхо и враги'],
  ['/pulls', 'Трекер круток', 'История и гарант'],
  ['/map', 'Интерактивная карта', 'Хуанлон и Ринасцита'],
  ['/meta', 'Мета и тир-лист', 'Башня невзгод и Воющие пустоши'],
  ['/calculator', 'Калькулятор урона', 'Оценка и сравнение Эхо'],
  ['/home', 'Главная', 'Витрина и архив'],
  ['/profile', 'Профиль', 'Витрина, коллекция и достижения'],
  ['/news', 'Новости', 'Обновления и события'],
  ['/guides', 'Гайды', 'Руководства и игровые механики'],
  ['/settings', 'Настройки', 'Обои, палитра и резервная копия'],
].map(([path, label, hint]) => ({ path, label, hint }));

const normalize = (s: string) => s.trim().toLowerCase().replaceAll('ё', 'е');
const matches = (words: string[], fields: string[]) => words.every(word => fields.some(field => normalize(field).includes(word)));

export function searchArchive(query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return {
    routes: words.length ? routes.filter(r => matches(words, [r.label, r.hint])) : routes.slice(0, 6),
    characters: words.length ? CHARACTERS.filter(c => matches(words, [
      c.name, c.id, c.element, ELEMENTS[c.element].label, c.role, WEAPON_LABELS[c.weapon],
    ])).slice(0, 12) : CHARACTERS.slice(0, 8),
  };
}
