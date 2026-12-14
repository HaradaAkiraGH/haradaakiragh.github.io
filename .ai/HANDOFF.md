# HANDOFF.md — Волна 3.5B (Стат оружия и BiS для Cost 4)

## Сделано (Antigravity)
- **Учёт стата оружия при подборе и оценке Cost 4** (`src/data/echoProfilesData.ts`, `src/utils/echoProfiles.ts`, `src/utils/echoScore.ts`, `src/utils/echoCompare.ts`):
  - Прописаны реальные статы сигнатурного оружия (`sigStat`: `'cr'` / `'cd'` / `'other'`) для всех 61 персонажей (напр., Hiyuki/Camellya/Jinhsi — CR, Carlotta/Changli/Jiyan/Zhezhi/Zani — CD, Cartethyia/Shorekeeper/Mornye/Brant — HP%/ER%).
  - Логика Cost 4 подстраивается под выбранное оружие (`Сигна / Крит. шанс / Крит. урон / АТК·HP·ER`): пушка на КШ делает `Крит. урон 44%` BiS (`КШ 22%` — `Ок ×0.92`), пушка на КУ делает `Крит. шанс 22%` BiS (`КУ 44%` — `Ок ×0.91`), пушка на АТК/HP/ER делает `КШ 22%` BiS (`КУ 44%` — `Ок ×0.94`, а у Cartethyia в 4-4-1-1-1 оба крита BiS), хилеры/поддержка сохраняют приоритет Лечения/% скейла.
  - Переключатель **«Оружие (стат пушки)»** добавлен в редактор (`CalculatorPage.tsx`, `useEchoWorkbench.ts`), а подсказки отображаются в карточке вердикта и блоке эталона (`EchoVerdictPanel.tsx`, `CharacterBuildGuideCard.tsx`).

## Проверки
- `npx oxlint src`, `npm run build` и `git diff --check` без ошибок после финальных правок; живая браузерная проверка (`1440×900` и `375×812`) подтвердила Hiyuki (`Сигна (КШ)` ↔ `Крит. урон`), Carlotta (`Сигна (КУ)` → `КШ 22% BiS`), мобильную сетку 2×2 без обрезки и 0 ошибок консоли.
- Локальный коммит и публикация на GitHub Pages выполнены сразу по запросу пользователя.
