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
| VIS-02 | P1 | ACTIVE | home-mobile.png и почти все mobile frames: consent занимает ~300/844 px (36%), перекрывает контент; desktop тоже заметно. Компактный текст/layout, равноправные allow/deny, 44px targets и privacy links, без изменений consent semantics; проверить short viewport, zoom, safe-area, меню и возврат фокуса. |
| VIS-03 | P1 | ACTIVE | nojs-history.png: пустая область featured image при наличии текста; в JS-on history фото видно. Добавлен decode witness для реального featured img в no-JS browser. Не утверждать, что asset сломан: возможен async paint/timing. |
| VIS-04 | P2 | ACTIVE | Canon/галерея: микронадписи и controls местами 9–10px с большим tracking и приглушённым цветом; проверить фактический контраст/zoom/target size. Сохранить editorial typographic hierarchy и визуал Canon, менять только доказанную проблему. |
| VIS-05 | P1 | ACTIVE | Desktop gallery: заметный золотой след курсора; mobile hero — заголовок частично на границе изображения и фона, основной CTA ниже перекрытия. Проверить cursor lifecycle/reduced-motion и композицию первого экрана, не удалять protected effects автоматически. |
| VIS-06 | P2 | ACTIVE | No-JS desktop кадры имеют светлую оболочку при dark browser preference; Canon сохраняет тёмный art direction. Проверить intentional SSR fallback, не классифицировать как регрессию без product contract. |

VIS-01/03: изменения только в проверках, не исправление runtime. CI пока не подтверждён; не присваивать DONE. VIS-02/04/05/06 требуют точных reproductions и owner visual approval; не переносить все идеи в отдельные PR без необходимости.

### W04 — покадровая арт-директорская приёмка (2026-12-07)

Все 29 оригинальных кадров artifact 15245207898, baseline bfbc9b0e, повторно осмотрены: 18 desktop (включая 1680px и no-JS), 11 mobile/tablet. Разграничивать подтверждённое наблюдение, эстетическую рекомендацию и runtime-гипотезу. Не считать deliberate asymmetry, full-bleed, blue/gold, tight serif, cursor/focus effects, native horizontal matrix scroll или обрезку viewport при скролле дефектом сами по себе. VIS-01–06 остаются открыты; нижеследующее уточняет scope, не создаёт дублирующие задачи.

| Кадр (visual-qa/*.png) | Наблюдение / acceptance |
|---|---|
| home-desktop-dark | Сильный hero; заголовок частично на руке/мешке; CTA2 и лента закрыты consent. Проверить локальный контраст и стык hero/лента, не менять бренд. |
| home-desktop-light | Pâtisserie действительно темнее: пиксели #2f5f94 вместо #6da8e2 в dark; фото остаётся тёмным. global.css 695–696 задаёт разные цвета. Проверить контраст по реальному фону, не перекрашивать весь сайт; нижний светлый fade сравнить со следующим блоком. |
| home-mobile | Намеренное наложение двухстрочного title на границу фото не баг; резкая горизонтальная кромка проходит за descenders и курсивом, проверить 320–430 и landscape. Панель перекрывает описание; focus ring поиска валиден после keyboard action. |
| home-mobile-menu | Сохранять минимализм; уточнить читаемость mono, разделить utility/privacy от primary nav, проверить двойное закрытие (X и label) и конкуренцию с consent; не удалять функциональность. |
| article-desktop | Двухколоночная шапка хороша; длинный H1, source/date и tags конкурируют с action row; метаданные заметно тише заголовка; боковая привязка обложки отличается от шапки — проверить намеренный editorial inset, не растягивать автоматически. |
| article-mobile | Back link и metadata занимают большую часть верхнего экрана; title читается, описание закрыто consent. Сравнить отступы back/divider/H1, переносы, первый экран после отказа. |
| materials-desktop-preview | Сразу после next пустая preview photo и активная рамка другой карточки, заголовок уходит в scroll body. VIS-01: decoded/stable + transition witnesses уже добавлены; проверить discoverability scroll, идентичность selected item, реальный h2 целиком. Sticky header обрезает верх H1 в прокрученном кадре — не доказательство layout bug. |
| materials-mobile | Карточка чрезмерно тёмная; кадр после скролла, отсутствие H1 не баг. Проверить resting/touch/focus states и читаемость title без consent. Описание hover preview не вводит в заблуждение touch посетителя? |
| materials-tablet | 2-column grid логичен; карточки разной яркости, первый outline может быть focus. Проверить контраст overlay per image и стабильность длинных заголовков, не выравнивать их жёсткой обрезкой. |
| history-desktop | Сильная иерархия; 19 материалов оторвано вправо, H1/description и featured split используют разные visual widths. Проверить alignment на одном grid, сохранить editorial whitespace. |
| history-mobile | Заголовок переносится естественно; intro с большим leading, счётчик непосредственно над consent. Проверить ритм после отказа, не сжимать весь экран. |
| history-tablet | H1 почти на всю ширину одной строкой, риск на промежуточных ширинах; featured media переходит к stacked layout. Проверить 768–1024 и длинные заголовки, не уменьшать шрифт вслепую. |
| canon-desktop-hero | Видна граница прямоугольной media-plane около y245 и y767; повторяется в nojs-canon. В x1200 RGB (29,23,15) на y244 → (23,18,14) на y245. canon-editorial.css ::after обещает continuous plane, radial mask не доводит край до нуля. Проверить на exact HEAD; минимальное feather/mask correction, сохранить единственный Ispahan, композицию и dark art direction. |
| canon-desktop-forme | Асимметричная сетка намеренная; фото обрезано viewport, не asset crop. Anchor Saint-Honoré имеет двойной outline при focus, проверить resting vs focus; маленькие dossier/CTA (source 7.5px meta), разный вертикальный ритм с Paris-Brest. |
| canon-desktop-signature | Крупный Ispahan и малый Baba создают ритм; нижние CTA на разных уровнях вследствие разных типов карточек. Не выравнивать асимметричную композицию; проверить title→deck→dossier alignment и CTA visibility. |
| canon-desktop-territoire | Три равных карточки, разная длина описаний даёт неодинаковый baseline CTA; здесь синхронизация нижней линии у равноправных карточек уместна, если не образует пустые поля. |
| canon-desktop-technique | Точки и тонкие линии — намеренная матрица. 8px column headers и 9px labels в source; активные/пустые ячейки различимы, но легенда и номера требуют контраста и увеличения. Проверить keyboard/zoom, не делать из декоративных точек фальшивые кнопки. |
| canon-desktop-research-entry | Убедительная editorial композиция; левый H2 почти к краю экрана, текст справа маленький/приглушённый, слишком велик разрыв между lead и timeline на этом viewport. Сохранить intentional whitespace, сравнить читаемость и общую gutter system. |
| canon-desktop-research-tatin | LÉGENDE/DOCUMENT split намеренный и полезный. Разная длина текста допустима; тонкая граница, слабые micro-label и link. Усилить distinction/readability без превращения в яркие alert boxes. |
| canon-home-gateway | Двойная рамка и corner ornaments — авторское решение. Панорама десертов цельная; проверить правый край последнего объекта и совмещение outer frame с homepage grid, не перегенерировать весь asset. |
| canon-wide-rail | Rail появляется от 1600px по контракту; узкие римские номера и label могут конкурировать с индексом карточки, проверить 1600/1680/1920, focus/active и отсутствие перекрытия. |
| canon-mobile | Это scrolled Act frame, не hero. Низ dossier, CTA и следующая карточка — логичная последовательность, но footer CTA слишком мелкий, consent скрывает нижнюю часть фото. Проверить actual top hero отдельно. |
| canon-mobile-technique | Снимок после программного scrollLeft=180 (audit_canon_visual.mjs), поэтому отсутствие левых row labels не horizontal overflow. Реальный usability-вопрос — теряется контекст строки при pan; проверить sticky label или другой лёгкий способ сохранить связь, не ломая contained scroll. Верх H2 прилегает к sticky header из-за скролла; проверить anchor offset. |
| canon-mobile-research-entry | Большой H2 читаем, но служебная строка chronology и serif description тише; 100px+ пустоты под шапкой в кадре, затем consent закрывает начало timeline. Проверить natural entry vs scroll positioning. |
| canon-mobile-research-tatin | Легенда и документ в стеке, видна только первая часть из-за consent/viewport; не считать вторую карточку пропавшей. Проверить непрерывность сравнения и достаточный визуальный маркер при переходе к Document. |
| nojs-home | Светлая оболочка и более светлая фотография; no-JS theme policy ещё не подтверждён. CTA читается, blue title темнее; проверить отсутствие декоративного курсора на x0/y0. |
| nojs-canon | Та же граница hero-plane, что с JS: не причина в entrance animation. Светлый header над тёмным Canon может быть намеренным. Проверить no-JS cursor artifact. |
| nojs-history | Пустое featured photo region, текст присутствует. VIS-03 decode witness уже добавлен; проверить завершённый paint. Видна часть золотого кольца в верхнем левом углу. |
| nojs-materials | Фото карточек загружены и выглядят лучше resting darkened/focused frames; сетка ровная; микроподписи теряются на фото. В левом верхнем углу частичный декоративный круг. |

**Дополнительные подтверждённые source leads:** Cursor.tsx рендерит #cursorAim в SSR, global.css задаёт fixed top:0,left:0, translate(-50%,-50%) и display:flex без явного default-hidden в показанном блоке. Проверить видимую четверть кольца в no-JS/до первого pointer move/reduced-motion; исправить жизненный цикл эффекта, а не удалить gold-spark cursor. VIS-05. Сопоставить screenshot before/after с сохранением keyboard focus. VIS-04 включает microtype 7.5–10px (не автоматически WCAG fail). VIS-06 — не менять SSR theme до проверки contract.

**Порядок:** сначала доказать settled preview/no-JS image, устранить unintended cursor fragment и hero seams/contrast при подтверждении на свежем HEAD; затем consent overlap и оптические улучшения. Принимать сравнительные кадры с consent untouched/denied/granted, обеими темами, resting/focus/hover, top и section boundaries, mobile/tablet/desktop. Статические кадры не доказывают smooth scrolling, motion timing, layout shifts, tab order, actual tap targets или соответствие WCAG; нужны targeted existing browser checks. W04 — review only, runtime не изменён.

### W05 — первая корректирующая волна (2026-12-07)

Один существующий PR #85; три узких runtime corrections, без изменения структуры/арт-дирекции:

- VIS-05 / VIS-06 — cursor overlays hidden by default; native cursor preserved until actual mousemove; aim positioned before reveal; cleanup clears canvas; no initial animation frame. Сохраняются trail, easing, размеры, эффекты букв. Добавлен first-pointer/no-JS browser witness. Reduced-motion / pointer-leave / dynamic device mode — отдельная проверка, не объявлять закрытыми.
- VIS-05 — Pâtisserie на тёмной фотографии получает существующую dark-hero палитру и в light theme; CSS resting color и JS per-letter palette согласованы. Остальная light theme без изменений. Existing theme toggle test теперь проверяет равенство hero color после переключения; fresh rendered contrast/hover comparison ещё требуется.
- VIS-05 (Canon hero seam) — explicit radial mask radii обеспечивают нулевую альфу на верхней, нижней и левой границах media plane. Сохраняются Ispahan, размер и положение, opacity, filters и заголовки. Приёмка: screenshot на 1440/1680, tablet, no-JS, comparison с baseline; проверить что десерт не потерял фактуру.
- MS-00 остаётся HOLD: registry DNS blocked в hosted shell, CI предыдущего HEAD queued, dependency blocker не обойдён. Полноценный site build/browser result и owner visual approval обязательны до DONE/merge. Изолированный hosted Chromium probe для c7d66e88 выполнен: no-pointer cursor visible→hidden, после activation виден в заданной точке (100,100), hero resting RGB (47,95,148)→(109,168,226), сумма абсолютных RGB-перепадов на верхнем шве тестовой однотонной плоскости x640/y253: 32→3. Это fixture с CSS-правилами и упрощённой разметкой, не build, не проверка React lifecycle, не настоящий after screenshot сайта. Доказательства fresh site screenshot и gate остаются HOLD. RDC calls=0, браузер sandbox закрыт.

### W06 — compact consent / gallery media (2026-12-07)

- Exact previous HEAD ac89fed1: CI 47831933527, Gallery 47831932443, Deep polish 47831932421 failed at dependency security audit (verified raw CI/Deep polish logs: 9 high + 1 critical); hygiene PASS. No verified browser regression or green browser gate. MS-00 remains HOLD.
- VIS-02: shorten explanatory copy without deleting consent/provider/rights disclosures; neutral title, equal visual emphasis of both decisions, mobile padding/type rhythm, two equal-width 44px+ buttons, viewport-height bound and scroll, descriptive ARIA. No changes to storage, loading, opt-out, providers, analytics IDs or privacy policy. Existing visual audit now checks 390×844 (<=230px panel), 320×568, landscape 844×390, control geometry, privacy link and deny (no analytics scripts); screenshots before choice and after denial. Need actual rendered candidate approval.
- VIS-01: preview remounts image on each article switch; previously requested original file even when responsive card derivative cached and omitted existing fallback. Reuse shared responsive image manifest with correct 450px slot and one-hop fallback. This addresses known inefficiency and failed-image path, not proof that the historical black transition is fixed. Existing settled decode and matching card witness retained; no hover timing or layout changes.
- Isolated hosted Chromium comparison for 988909b0: exact panel markup/CSS with neutral fixture background (not whole site). 390×844: height 300.12→192.78px, 35.6→22.8% viewport; 320×568: 329.38→192.78px, 58.0→33.9%; 844×390: 208.06→176.81px, 53.3→45.3%. All three panel/control geometry checks PASS, both buttons ≥44px, mobile equal widths, policy link visible. Landscape still occupies 45.3%; assess fresh rendered site before further compression. Browser closed; RDC calls 0. No production analytics requests in fixture. Actual consent JS, focus restoration, gallery integration, full browser evidence and owner approval remain required.
- Full build/browser/owner comparison and MS-00 stay open. No new PR, no extra dependencies, no security exceptions.

### W07 — Canon matrix and microtype (2026-12-07)

- Previous HEAD 95301482: hygiene PASS; CI 47835307550 failed earlier than npm audit at strict source links: HTTP 404 BnF record https://ccfr.bnf.fr/portailccfr/ark:/16871/004b80364125, affected __metadata__ and escoffier-biography; 395 unique URLs, 1 dead, 67 blocked (17% <35%). Gallery 47835307594 and Deep polish 47835307613 still fail security audit. MS-00 now has independent source-link blocker: verify authoritative replacement supporting the same exact claim or revise claim, do not add exception or generic source. No source changes in W07.
- VIS-04: Canon technique matrix number 8→12px, label 9→12px (11px at <=760), instructions 8→11px, stronger opacity and reduced tracking; dossier metadata 7.5→11px with wrapping. Keep serif display titles, 8 technique rows, 15 works, 21 real relationships, all links and art direction. No change to documentary corpus.
- Mobile/tablet matrix uses sticky opaque first column only where grid can overflow; mobile first column 132–168px, work columns 48px, no artificial pagination. Preserve native contained horizontal scrolling and all real links. Keyboard focus on scroll region and instructions added. Existing Canon visual gate now checks labels stay aligned and uncut after pan, end column remains reachable, no document overflow. Need actual screenshots on exact HEAD, at 320/390/768/1440, with consent dismissed and keyboard/touch.
- Hosted Chromium isolated matrix fixture (actual 8 technique labels, 15 columns, 21 relationships, subset of exact CSS, system monospace; not Astro/React build): at 320/390/768 widths after horizontal scrollLeft=180, first label left offset −179→0px; at max scroll last column right gap 39→0px on 320/390, sticky offset 0px at all three narrow widths. At 1440 no scroll, label remains in original grid. No document overflow or clipped labels at any of the four widths. Browser closed, RDC calls=0. Before/after screenshots inspected; full site layout/real fonts and keyboard behavior not yet certified.
- Independent BnF recheck: original exact record 004b80364125 is currently retrievable via public web, title Auguste Escoffier et Brigades de cuisine, with biographical description and specific brigade archive items. CI HTTP 404 therefore not proof of permanently dead document; no exception and no source replacement just to make CI green. Specific parent inventory Fonds Auguste Escoffier https://ccfr.bnf.fr/portailccfr/ark:/16871/005FRCGMNOV-061615401-b6X also retrievable and supports biographical/brigade claims. The existing metadata sourceLabel 'Auguste Escoffier School' mismatches BnF; verify/correct during editorial wave. Reconcile next strict probe before changing source or claim; retain precise primary evidence.
- Do not adjust equal-card CTA baselines or redesign Canon until current real screenshots and separate comparison establish need. This is intentionally bounded to clear source-backed issues. Full build/browser/owner review and P0 remain HOLD.

## Визуальный контракт владельца

- До реализации значимой переработки показать **реальный baseline** (URL, SHA если известен, viewport, theme), а затем отдельно явно маркированный концепт/preview. Не выдавать референсы/генерированные макеты за сайт. Не менять фирменный dark-first, premium hover и native MPA автоматически.
- Candidate screenshots из actual rendered build на exact HEAD: desktop (например 1440×1000), mobile (390×844), при необходимости tablet; dark/light, состояние навигации и новые отделы. Использовать существующие visual/browser workflows и artifacts, не коммитить screenshot dumps.
- Показать владельцу ключевые кадры и конкретные изменения, принять замечания, итеративно исправить root cause, повторить релевантные проверки. Не merge существенный визуальный scope до явного принятия desktop/mobile. Старые незатронутые разделы проверять на регрессию, не redesign.
- Не добавлять fake pages, placeholders, дублирующие UI registries, hard-coded article counts, post-build HTML fixes, ослабленные gates или новые библиотеки без причины. Использовать Production Section Playbook и текущие data/SEO/media contracts.

## Передача работы

Текущий следующий шаг: MS-00 — проверить свежий HEAD/PRs, получить сетевой npm executor и устранить root cause; advisory IDs GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f, GHSA-cf2h-pxjq-68xw, GHSA-c859-jr93-m5j4. Сверить fixed versions в официальных advisory и registry (кандидаты cross-spawn >=7.1.1, minimatch >=11.0.8), проверить совместимость, не слепо доверять этим числам. Далее MS-01. Никаких обещаний завершения до доказательств.

Новый чат: «Продолжай Milovi School, repo FedorMilovanov/Milovi_School. Прочитай AGENTS.md и docs/SCHOOL_COMPLETION_PLAN.md на актуальном main/активном PR. Сверь exact HEAD и текущие исполнители. Возьми первый незакрытый пункт, доведи до доказанного результата без костылей. Визуальные изменения покажи мне до merge. Обнови статус и evidence в одном плане, не плодить отчёты/ветки».
