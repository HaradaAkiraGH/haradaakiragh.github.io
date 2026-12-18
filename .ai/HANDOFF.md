# HANDOFF.md — Stellar Wiki, 404 «Сигнал потерян» (Antigravity)

База `df17e9d` в `main` (`2002f28` заменён новым локальным коммитом). Изменения только локально, без `git push` и деплоя — ждём просмотра владельцем.

- `NotFoundPage.tsx` переработана без референсов и без Камеллии: полноэкранная сцена поверх живого `<BackgroundFX />` (Обсерватория Соларис-3, наследует обои и палитру).
- В `src/components/notFound/` удалены старые файлы мыши/лепестков (`Flight.tsx`, `Petals.tsx`, `wingFlight.ts`, `scene.css`, `noctule.webp`, `petals.webp`).
- Добавлены `SignalLost.tsx` и `signalLost.css`: орбитальное лого `<StellarMark size={78} orbit />`, частотный бейдж со случайным скремблингом, крупная `404` в `Unbounded` с полупрозрачными тёплыми (`--rim`) и холодными (`178 216 250`) срезами помех (`mix-blend-mode: screen`), тонкие scanlines, скан-полоса, шум, прицельные уголки и вспышка глитча по клику/наведению.
- Навигация: кнопки «На главную» (`/home`), «К персонажам» (`/characters`) и `Escape` → `/home`. `App.tsx` оставляет `*` вне `Guard`/`Layout`.
- Уменьшение анимаций: `prefers-reduced-motion` и `useMotionDisabled()` (`data-moving="false"`) полностью останавливают помехи и скремблинг.
- Обновлён `scripts/qa/routes.mjs` под новый состав 404 (проверка `404`, «Координаты не найдены», обе ссылки, 2 canvas `.observatory`, 0 `aside`).
- Проверено: `npx oxlint src` (`0/0` на 178 файлах), `npm run build` (`1.00s`, `0` ошибок; `NotFoundPage` `5.17 kB` JS / `13.39 kB` CSS), Playwright (`1440×900`, `1280×800`, `375×812`, `reduced-motion`, клик-глитч, `Escape`).
- `/login`, `src/components/auth/`, `public/` и `supabase/` не затрагивались.
