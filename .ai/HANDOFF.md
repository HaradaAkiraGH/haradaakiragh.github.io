# HANDOFF.md — Stellar Wiki

- 14 декабря 2026 года · Codex · Волна 2.2 «Энциклопедия» завершена. Следующая по очереди — 2.3 из TASKS.md.
- CharactersPage и MetaPage используют единый порядок T0–T3 из utils/characterTier.ts. Каталог учитывает getTowerTier и помещает героев без оценки в конец. Phoebe выше Changli.
- CharacterCard, CharacterPage и CharacterTabs скрывают пустые титулы через characterTitle. В пустом рейтинге оружия выводится «Нет данных». В мете неизвестная цепь обозначена S?, подтверждённые S0 и S6 сохранены.
- BestiaryPage сокращён с 1026 до 366 строк. Сетка, диалоги, иконки, описание полок и модель формы вынесены в components/bestiary. Хук useBestiaryCatalog объединяет записи, считает материалы, применяет фильтры и читает catId.
- Стандартные адреса полок — /bestiary/materials, /bestiary/weapons, /bestiary/echoes и /bestiary/enemies. После успешной загрузки неизвестный адрес заменяется на /bestiary. Для синхронизации указан размер встроенного набора.
- npm run build прошёл. npx oxlint src завершился с 0 ошибками и 0 предупреждениями.
- Playwright в Chrome на 1440×900 и 375×812 проверил сортировку, Jianxin, Lingyang, Camellya, пустую историю и S0/S6, фильтры, прямые ссылки, F5, «Назад», неизвестную полку и закрытие описания. Консоль чистая, ячейки без backdrop-filter.
- Использованы тестовая сессия и два набора данных — 163 встроенных материала и 248 со снимком API. Запись в облако не выполнялась.
- Публикация через .github/workflows/deploy.yml по SHA коммита main.
