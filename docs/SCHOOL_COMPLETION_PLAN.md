# Milovi School — развитие направлений и закрытие волны

**Статус:** OPEN · контрольная точка 2026-12-07 · владелец продукта утверждает визуальные изменения.
**Цель:** довести существующие направления до цельного образовательного продукта без переписывания зрелых разделов, пустых страниц и бесконечной полировки. Это единственный рабочий план данной волны, не замена AGENTS.md или Production Section Playbook.

## Вход для нового агента

1. Прочитай AGENTS.md, этот файл, docs/PRODUCTION_SECTION_PLAYBOOK.md и OWNER.md. README — карта проекта. Для истории/Canon используй профильные closeout/playbook.
2. Сверь GitHub main, открытые PR, точные HEAD, последние CI/Deploy и live /release.json. Не принимай snapshot ниже за текущую истину. Проверь, кто уже выполняет задачу; не дублируй ветки и не редактируй чужой активный scope.
3. Возьми первый незакрытый исполнимый пункт. Сначала root cause и минимальный реальный результат, потом соответствующие действующие проверки. Если P0 заблокирован, можно исследовать/готовить editorial scope и концепции, но не публиковать непроверенный runtime.
4. После существенного результата обнови строку в этой таблице и ссылку на доказательство в том же PR (не создавай отдельные отчёты на каждую итерацию). Статусы TODO / ACTIVE / HOLD / DONE; DONE только с доказательством по критерию. HOLD содержит конкретный блокер, следующий шаг и ответственного исполнителя/владельца, если известен.
5. Не повторяй завершённое исследование без новой причины. После полного закрытия волны сохранить короткий итог в этом документе, дальнейшие идеи — не текущий долг.

## Проверенный исходный аудит (2026-12-07)

Source main [1d11abae](https://github.com/FedorMilovanov/Milovi_School/commit/1d11abaec4f7e6ff7de34871c35f3d3efab588d3). Последний подтверждённый deployment [9a0b52e6](https://github.com/FedorMilovanov/Milovi_School/actions/runs/46133957562) 2026-11-28. Между ними [один dependency commit, два файла](https://github.com/FedorMilovanov/Milovi_School/compare/9a0b52e6...1d11abae); live SHA на момент независимого прохода повторно не получен.

- 158 уникальных статей: 155 legacy + 2 Canon + 1 история. 58 шефы (14 персональных категорий), 55 recipes, 14 techniques, 19 history, 7 french-cuisine, 5 chiffres-gourmands. Считать по реальным IDs, не превращать цифры snapshot в magic constants.
- Canon: 15 объектов/15 реальных article bindings, входят в 158, не суммировать повторно. 15 досье проходят source-depth gate (>=1000 слов, >=5 разделов). История: отдельный /history/, 6+10+3 статьи с evidence model. Не открывать закрытый scope Canon заново.
- Главная MainCategories имеет 4 карточки: chefs, techniques, recipes, chiffres. Cuisine доступна как фильтр и через CommandPalette, без отдельной SSR landing; история имеет самостоятельный маршрут и nav. 19 категорий включают 14 персональных, не равно 19 самостоятельным отделам. Галерея /materials/ — единая библиотека.
- 7 cuisine IDs: cuisine-sauces, cuisine-brigade, cuisine-fond-brun, cuisine-sauces-history, recipe-gougeres, cuisine-galette, crookie-conticini. Последние два — прежде всего pastry; Gougères — несладкая выпечка. Не ломать URL при корректировке классификации.
- 14 кандидатов Boulangerie/Viennoiserie (пересекаются с существующими разделами, не 14 новых статей): crookie-conticini, ansel-dka, felder-alsace, cuisine-galette, kayser-sourdough-pastry, croissant-history, lignac-kouign-amann, recipe-croissant-poilane, recipe-kouglof, recipe-brioche, recipe-gougeres, recipe-chausson-aux-pommes, recipe-pain-au-chocolat, recipe-pain-perdu. Проверить тематическую релевантность каждого, не переносить все механически.
- Chiffres: chiffres-marche-15mlrd, chiffres-macarons-laduree-herme, chiffres-education-mof, chiffres-luxury-desserts, chiffres-anatomie-gateau (последний ближе к технологиям). Раздел не должен обещать рейтинг/оборот без источника и периода.
- Все 155 base image references уникальны и существуют в репозитории; 223 растровых article assets. Это проверка привязок, не свежая человеческая визуальная приёмка. Предыдущий semantic audit: docs/IMAGE_SEMANTIC_AUDIT_2026-11-03.md.
- Related articles сейчас same-category first и до 3; возможна слабая межпредметная связь. Не строить новый recommendation engine без доказанной необходимости.
- P0: CI [47489699622](https://github.com/FedorMilovanov/Milovi_School/actions/runs/47489699622), Gallery [47489699539](https://github.com/FedorMilovanov/Milovi_School/actions/runs/47489699539), Deploy [47489699481](https://github.com/FedorMilovanov/Milovi_School/actions/runs/47489699481) остановлены на dependency audit, не доказанная UI-регрессия. npm audit: 10 findings (9 high, 1 critical), cross-spawn 7.0.6 и minimatch 11.0.1 (override). [PR #84](https://github.com/FedorMilovanov/Milovi_School/pull/84) сохраняет обе версии, CI/Gallery/Deep polish FAIL, Canon gateway visual PASS; не merge как security fix. [PR #77](https://github.com/FedorMilovanov/Milovi_School/pull/77) — отдельная draft policy, не перехватывать.
- Исторический visual baseline извлечён из [успешного Gallery run 46100071023](https://github.com/FedorMilovanov/Milovi_School/actions/runs/46100071023), artifact 15245207898, exact SHA bfbc9b0ed7f18cf966ede824524c26db1299fe6b, 2026-11-28: report 174/174 PASS, desktop 1440×1000, mobile 390×844, light/dark. Это не fresh live screenshot. Desktop/mobile hero явно обещает только французскую pâtisserie; на mobile first-visit consent banner занимает около нижней трети экрана и перекрывает часть текста. При MS-06 проверить первое посещение, отказ/согласие, восстановление чтения; не ослаблять privacy consent и не менять banner без UX evidence. Скриншоты хранятся в CI artifact, не в Git.
- Не подтверждены текущие desktop/mobile screenshots, CWV, живой SHA и GSC метрики. Hosted shell не разрешает npm registry и production domain, Firecrawl credits exhausted, GSC Wizard subscription expired. Проверка выбранного RDC device: offline; локальных команд/тяжёлых задач на компьютере владельца не запускали. Не выдавать source review за visual certification.

## Исполнение (конечный scope)

| ID | Приоритет | Статус | Результат и критерий закрытия |
|---|---|---|---|
| MS-00 | P0 | HOLD | Исправить зависимости на официально подтверждённые совместимые patched versions; штатный npm lock regeneration, npm ci, audit без снижения порога, exact-head CI/Gallery/Deploy и live proof. Блокер: DNS/egress текущей среды; использовать допустимый сетевой executor/CI, не ручной lock и не --force. |
| MS-01 | P1 | ACTIVE | Зафиксировать границы разделов и реальные ID sets, типы учебных материалов и маршруты; исправить только доказанную misclassification, сохранить URLs. Проверить, нужны ли отдельные landing Cuisine/Chiffres/Techniques/Boulangerie; не публиковать пустые разделы. |
| MS-02 | P1 | TODO | Cuisine: учебный индекс и содержательный фундамент (существующие статьи + реальные редакционные пробелы); источники, media, SEO, связность. |
| MS-03 | P1 | TODO | Boulangerie/Viennoiserie: собрать релевантный cross-category корпус, заполнить базовые пробелы хлебопечения, затем решить нужен ли отдельный route. |
| MS-04 | P1 | TODO | Chiffres: проверяемые показатели, периоды, методика, полезные таблицы/графики; определить границу с технологиями. |
| MS-05 | P1 | TODO | Техники: карта компетенций, выявить незакрытые основы; приоритет технологической ясности, диагностики ошибок, безопасных практик и cross-links. |
| MS-06 | P2 | TODO | Главная и навигация: целостная иерархия, понятные названия, достойная видимость всех реально готовых отделов. Показать владельцу сравнение текущего и предлагаемого визуала; получить отдельное desktop/mobile approval. |
| MS-07 | P2 | TODO | Улучшить только доказанно слабые связи статей/категорий; реальные маршруты, keyboard/touch, no-JS, SEO, не отправлять full corpus в client. |
| MS-08 | P1 | TODO | Финальная приёмка: existing permanent gates, desktop/mobile/tablet browser, dark/light, reduced motion, accessibility, semantic media, SEO, exact SHA, live smoke. Закрыть только подтверждённое; показать владельцу итоговые скриншоты. |

### Редакционный backlog (кандидаты, не квоты)

Cuisine: карта классической кухни; методы тепловой обработки; fonds/jus/demi-glace (не дублировать cuisine-fond-brun); эмульсионные соусы; mirepoix; boeuf bourguignon; coq au vin; bouillabaisse; ratatouille; quiche Lorraine; gratin dauphinois; рыба. Перед написанием проверить coverage существующих статей и источники, объединять пересечения.

Boulangerie: хлебная закваска, мука/гидратация, ферментация/расстойка, багет, pain de campagne, ламинирование, диагностика. Сначала использовать подтверждённый корпус, а не генерировать заново.

Chiffres: себестоимость/ценообразование, производительность/списания, организация производства, рынок/образование; реальные данные и явно маркированные учебные примеры. Источники INSEE, профильные учреждения, официальные данные домов; без вымышленных оборотов.

Techniques: эмульсии, пектины/желирование, сахар/кристаллизация, пены, физика теста, охлаждение/заморозка, активность воды, food safety, масштабирование рецептур. Глубина определяется предметной полнотой, не одинаковым числом статей. История и Canon сохраняются; новые исторические темы только при доказанном редакционном смысле.

## Визуальная приёмка baseline — открытые дефекты (W03, 2026-12-07)

Все 29 PNG из artifact 15245207898 просмотрены; baseline bfbc9b0e, не live/current HEAD. Не считать 174/174 PASS доказательством pixel-quality.

| ID | Приоритет | Статус | Наблюдение / следующий шаг |
|---|---|---|---|
| VIS-01 | P1 | ACTIVE | materials-desktop-preview.png: чёрная область фото после смены материала, одновременно выделена другая карточка. Заголовок обрывается внутри scrollable body. Сначала воспроизвести на settled frame; добавлен decode + matching article image witness в существующий visual script, сохранён и переходный кадр. Не менять hover contract до диагноза. |
| VIS-02 | P1 | TODO | home-mobile.png и почти все mobile frames: consent занимает ~300/844 px (36%), перекрывает контент; desktop тоже заметно. Компактный текст/layout, равноправные allow/deny, 44px targets и privacy links, без изменений consent semantics; проверить short viewport, zoom, safe-area, меню и возврат фокуса. |
| VIS-03 | P1 | ACTIVE | nojs-history.png: пустая область featured image при наличии текста; в JS-on history фото видно. Добавлен decode witness для реального featured img в no-JS browser. Не утверждать, что asset сломан: возможен async paint/timing. |
| VIS-04 | P2 | TODO | Canon/галерея: микронадписи и controls местами 9–10px с большим tracking и приглушённым цветом; проверить фактический контраст/zoom/target size. Сохранить editorial typographic hierarchy и визуал Canon, менять только доказанную проблему. |
| VIS-05 | P2 | TODO | Desktop gallery: заметный золотой след курсора; mobile hero — заголовок частично на границе изображения и фона, основной CTA ниже перекрытия. Проверить cursor lifecycle/reduced-motion и композицию первого экрана, не удалять protected effects автоматически. |
| VIS-06 | P2 | TODO | No-JS desktop кадры имеют светлую оболочку при dark browser preference; Canon сохраняет тёмный art direction. Проверить intentional SSR fallback, не классифицировать как регрессию без product contract. |

VIS-01/03: изменения только в проверках, не исправление runtime. CI пока не подтверждён; не присваивать DONE. VIS-02/04/05/06 требуют точных reproductions и owner visual approval; не переносить все идеи в отдельные PR без необходимости.

## Визуальный контракт владельца

- До реализации значимой переработки показать **реальный baseline** (URL, SHA если известен, viewport, theme), а затем отдельно явно маркированный концепт/preview. Не выдавать референсы/генерированные макеты за сайт. Не менять фирменный dark-first, premium hover и native MPA автоматически.
- Candidate screenshots из actual rendered build на exact HEAD: desktop (например 1440×1000), mobile (390×844), при необходимости tablet; dark/light, состояние навигации и новые отделы. Использовать существующие visual/browser workflows и artifacts, не коммитить screenshot dumps.
- Показать владельцу ключевые кадры и конкретные изменения, принять замечания, итеративно исправить root cause, повторить релевантные проверки. Не merge существенный визуальный scope до явного принятия desktop/mobile. Старые незатронутые разделы проверять на регрессию, не redesign.
- Не добавлять fake pages, placeholders, дублирующие UI registries, hard-coded article counts, post-build HTML fixes, ослабленные gates или новые библиотеки без причины. Использовать Production Section Playbook и текущие data/SEO/media contracts.

## Передача работы

Текущий следующий шаг: MS-00 — проверить свежий HEAD/PRs, получить сетевой npm executor и устранить root cause; advisory IDs GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f, GHSA-cf2h-pxjq-68xw, GHSA-c859-jr93-m5j4. Сверить fixed versions в официальных advisory и registry (кандидаты cross-spawn >=7.1.1, minimatch >=11.0.8), проверить совместимость, не слепо доверять этим числам. Далее MS-01. Никаких обещаний завершения до доказательств.

Новый чат: «Продолжай Milovi School, repo FedorMilovanov/Milovi_School. Прочитай AGENTS.md и docs/SCHOOL_COMPLETION_PLAN.md на актуальном main/активном PR. Сверь exact HEAD и текущие исполнители. Возьми первый незакрытый пункт, доведи до доказанного результата без костылей. Визуальные изменения покажи мне до merge. Обнови статус и evidence в одном плане, не плодить отчёты/ветки».
