# HANDOFF.md — Волна 3.4B (Уточнение профилей 61 героя и Cost 3/1)

## Сделано (Antigravity)
- **Сверка всех 61 профилей и Соната-сетов** (`src/data/echoProfilesData.ts`, 154 строки; `src/utils/echoProfiles.ts`; `src/data/prydwenMeta.ts`):
  - **Hiyuki**: исправлены `lib_dmg` (`Высвобождение %`) + `erNeed: 'medium'`, актуальный сет **Wishes of Quiet Snowfall («Желания тихого снегопада»)** и босс `Reminiscence: Threnodian - Voidborne Construct`.
  - Выверены профили 2.x–3.x героев (`Mornye` — DEF% + 260% ER + `Halo of Starry Radiance`, `Jingran` — HP% + `Lamp of Nether Road`, `Aemeath`, `Luuk Herssen`, `Sigrika`, `Lynae`, `Iuno`, `Qiuyuan`, `Buling`, `Suisui`, `Lily`, `Lucy`, `Denia`, `Hsin`, `Suoming`, `Qingxiao`, `Chisa`, `Rebecca`, `Yangyang Xuanling`, `Augusta`, `Galbrena` и весь базовый ростер).
  - Веса саппортов/хилеров (`Mornye`, `Suisui`, `Lily`, `Buling`) в `echoScore.ts` теперь опираются на профиль `preferHealOn4`, а не только на грубую роль каталога.
- **Cost 3, русские статы и Cost 1 математика** (`src/utils/echoScore.ts`, `CalculatorPage.tsx`, `EchoVerdictPanel.tsx`, `CharacterBuildGuideCard.tsx`, `SubstatRow.tsx`, `StatSelect.tsx`):
  - Мейн-стат Cost 3 отображает стихию выбранного героя (напр. `Бонус Глацио 30%` для Hiyuki); `BiS` и `Ок` разделены (`Бонус стихии 30%` = `BiS`, альтернативные `Сила атаки 30%` / `ER 32%` = `Ок`).
  - Сабстаты, мейн-статы и подсказки локализованы в стиле русского клиента (`Крит. шанс`, `Высвобождение %`, `Восст. энергии`, `Защита 22.8%`).
  - Исправлен баг `summarizeLoadout`: Cost 1 больше не прибавляет ошибочные `+100 Flat ATK` (указан корректный фиксированный стат `+2280 HP`).
  - Убрана обрезка в карточке вердикта и блоке эталона; расширена колонка сабстатов до `255px`; добавлена защита от дубликатов при повторном сохранении на полку.

## Проверки
- `npx oxlint src`, `npm run build` и `git diff --check`: без ошибок после всех финальных правок.
- Браузерная проверка (`1440×900` и `375×812`, mock API): проверены Hiyuki (`Cost 3 · Бонус Глацио 30%`, `Высвобождение %`, `Wishes of Quiet Snowfall`), Cost 1 (`+2280 HP`, перенос в расчёт урона), Mornye (`Защита %` + `Восст. энергии`, `Halo of Starry Radiance`), 0 ошибок консоли/404, 0 горизонтального скролла на `375×812`, видеофон сохранён (до финальной полировки текста подсказки mismatch и дедупликации полки).

## Следующий шаг
- Локальный коммит на ветке `main` готов к публикации (`пушь`).
