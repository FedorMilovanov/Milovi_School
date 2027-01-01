import { articleImageDimensions } from './articleImageDimensions'
import { dc } from './deepContents'
import type { Article, ArticleMeta } from './types'
export type { Article, ArticleMeta, RecipeData } from './types'

// Возвращает глубокий контент. Fallback-шаблон запрещён: если контент
// отсутствует, сборка должна упасть, а не выпускать thin/duplicate page.
const body = (_topic: string, _id?: string) => {
  if (_id && dc[_id]) return dc[_id]
  throw new Error(`[articles] Missing deepContents entry for ${_id ?? _topic}`)
}

export const articles: Article[] = [
  { id: 'grolet-lemon-yuzu', title: '«Лимон» Седрика Гроле: рецептурный разбор десерта-обманки', excerpt: 'Ганаш юдзу, лимонный мармелад и тонкая оболочка: разбираем пропорции, технологию и отличия опубликованных рецептур.', content: body('Седрик Гроле и лимон', 'grolet-lemon-yuzu'), category: 'cedric-grolet', author: 'AD Magazine, Four Magazine, Pavoni Italia', readTime: 6, image: '/images/articles/grolet-lemon-yuzu.webp', tags: ['лимон', 'юдзу', 'yuzu', 'ганаш', 'обманка'], sourceUrl: 'https://www.admagazine.fr/lifestyle/le-carnet-adresses-de/diaporama/la-recette-du-citron-de-cedric-grolet-devoilee/55258', date: '2025-01-15', updatedAt: '2026-11-28', sourceLabel: 'AD Magazine — Le Citron (2019)' },
  { id: 'herme-ispahan-deep', title: 'Десерт Испахан от Пьера Эрме: Рецепт архитектуры вкуса (роза, личи и малина)', excerpt: 'Полный учебный разбор культового десерта: кислота малины, цветочный верх розы, сочная середина личи.', content: body('Испахан Пьера Эрме', 'herme-ispahan-deep'), category: 'pierre-herme', author: 'PH10, Traveling Foodies, PastryClass', readTime: 5, image: '/images/articles/herme-ispahan-deep.webp', tags: ['Испахан', 'роза', 'личи', 'малина'], sourceUrl: 'https://travellingfoodies.wordpress.com/2011/03/25/pierre-hermes-ispahan/', date: '2025-01-22', sourceLabel: 'Traveling Foodies' },
  { id: 'perret-softness-volume', title: 'Франсуа Перре и десерты Ritz Paris — как устроена лёгкость', excerpt: 'Как Франсуа Перре превратил мадлен в бабу с пропиткой. Разбор меню Salon Proust, интервью шефа и упражнение для сравнения текстур.', content: body('Франсуа Перре', 'perret-softness-volume'), category: 'francois-perret', author: 'Ritz Paris, PalaceScope, Le Chef', readTime: 5, image: '/images/articles/perret-softness-volume.webp', tags: ['мягкость', 'Ritz', 'сахар', 'текстура'], sourceUrl: 'https://dam-media-prd.ritzparis.com/pm_12964_1_1569-rsji5g5q9n.pdf', date: '2025-02-01', updatedAt: '2027-01-01', sourceLabel: 'Ritz Paris · Salon Proust (PDF, с. 3)' },
  { id: 'heitzler-ethical-pastry', title: 'Клер Эйцлер: сезонность, фермеры и этичная выпечка', excerpt: 'Глубокий материал по интервью Chefs for Impact, Valrhona и Pastry Arts: почему клубника зимой меняет профессию.', content: body('Клер Эйцлер', 'heitzler-ethical-pastry'), category: 'claire-heitzler', author: 'Chefs for Impact, Valrhona, Pastry Arts Magazine', readTime: 4, image: '/images/articles/heitzler-ethical-pastry.webp', tags: ['этичная выпечка', 'сезонность', 'фермеры'], sourceUrl: 'https://www.valrhona-collection.com/blogs/news/rencontre-cheffe-claire-heitzler', date: '2025-02-10', sourceLabel: 'Chefs for Impact' },
  { id: 'couvreur-full-course', title: 'Секреты эклеров и мильфея от Янна Куврера: Разбор техник французской школы', excerpt: 'Исчерпывающий конспект 14 уроков Янна Куврера: заварное тесто, пралине-крем, масляный крем и мильфей.', content: body('Янн Куврер', 'couvreur-full-course'), category: 'yann-couvreur', author: 'PastryClass, Gault&Millau', readTime: 5, image: '/images/articles/couvreur-full-course.webp', tags: ['курс', 'choux', 'пралине', 'мильфей'], sourceUrl: 'https://mypastryclass.com/blogs/articles/yann-couvreur-teaches-elite-parisian-pastries', date: '2025-02-20', sourceLabel: 'PastryClass' },
  { id: 'felder-fundamentals', title: 'Базовые рецепты французской выпечки от Кристофа Фельдера: Тесто и кремы без ошибок', excerpt: 'Почему книга Patisserie стала рабочей базой: 3200 фотографий, пошаговые уроки, кремы, тесто, тарты.', content: body('Кристоф Фельдер', 'felder-fundamentals'), category: 'christophe-felder', author: 'Christophe Felder references', readTime: 5, image: '/images/articles/felder-fundamentals.webp', tags: ['Фельдер', 'основы', 'школа'], sourceUrl: 'https://headbutler.com/reviews/patisserie-mastering-the-fundamentals-of-french-pastry/', date: '2025-03-01', sourceLabel: 'Head Butler' },
  { id: 'herme-biography', title: 'Пьер Эрме: «Дерзость — вот что сделало меня успешным за 50 лет»', excerpt: 'Детальный материал по жизни и карьере Пьера Эрме: Эльзас, ученичество у Ленотра в 14 лет, 11 лет в Fauchon, Ladurée и 60+ точек по миру.', content: body('Пьер Эрме', 'herme-biography'), category: 'pierre-herme', author: 'AFP, Michelin Guide, Pastry Workshop', readTime: 5, image: '/images/articles/herme-biography.webp', tags: ['биография', 'Ленотр', 'Fauchon'], sourceUrl: 'https://www.laliste.com/news/pierre-herme-the-picasso-of-pastry', date: '2025-03-10', updatedAt: '2026-09-16', sourceLabel: 'La Liste' },
  { id: 'grolet-fruits-full', title: 'Гроле: фрукты, оболочка, начинка, аэрограф и правдоподобие', excerpt: 'Техническая карта реалистичного фруктового десерта: от белого шоколада до геля с чистым вкусом.', content: body('Седрик Гроле фрукты', 'grolet-fruits-full'), category: 'cedric-grolet', author: 'PastryClass', readTime: 5, image: '/images/articles/grolet-fruits-full.webp', tags: ['фрукты', 'шоколад', 'аэрограф'], sourceUrl: 'https://mypastryclass.com/blogs/articles/cedric-grolet-teaches-fruits-nuts-and-flowers', date: '2025-03-20', sourceLabel: 'PastryClass' },
  { id: 'michalak-chocolate-salt', title: 'Мишалак: шоколад, морская соль и принцип щедрой выпечки', excerpt: 'Как чемпион мира делает десерт понятным, ярким и не скучным: соль, текстура, щедрость.', content: body('Кристоф Мишалак', 'michalak-chocolate-salt'), category: 'christophe-michalak', author: 'Taste and Flavors', readTime: 4, image: '/images/articles/michalak-chocolate-salt.webp', tags: ['шоколад', 'соль', 'щедрость'], sourceUrl: 'https://www.tasteandflavors.com/christophe-michalak/', date: '2025-04-01', sourceLabel: 'Taste and Flavors' },
  { id: 'conticini-praline', title: 'Пралине Контисини: орехи, сироп 116–118°C и карамелизация', excerpt: 'Проверенная формула Philippe Conticini: 300 г фундука, 300 г миндаля, 400 г сахара, 100 г воды и стадия sablage.', content: body('Филипп Контисини', 'conticini-praline'), category: 'philippe-conticini', author: 'Philippe Conticini, Meilleur du Chef', readTime: 5, image: '/images/articles/conticini-praline.webp', tags: ['пралине', 'осмос', 'фундук'], sourceUrl: 'https://www.meilleurduchef.com/fr/recette/praline-maison.html', date: '2025-04-10', updatedAt: '2026-09-16', sourceLabel: 'Meilleur du Chef' },
  { id: 'crookie-conticini', title: 'Crookie: от Maison Louvard до мирового тренда', excerpt: 'Документированная история Stéphane Louvard, повторной выпечки круассана с cookie dough и вирусного распространения продукта.', content: body('Crookie Maison Louvard', 'crookie-conticini'), category: 'french-cuisine', author: 'BBC Travel, AFP, Maison Louvard', readTime: 5, image: '/images/articles/crookie-conticini.webp', tags: ['Crookie', 'Лувар', 'тренды', '2024'], sourceUrl: 'https://www.bbc.com/travel/article/20240305-the-surprisingly-complicated-history-of-the-croissant', date: '2025-04-20', sourceLabel: 'BBC Travel — crookie and croissant history' },
  { id: 'metayer-secrets', title: 'Нина Метайе: 3 секрета выпечки от лучшего кондитера мира', excerpt: 'Практические советы от обладательницы титула лучший шеф-кондитер 2023: мусс, соль и уважение к фрукту.', content: body('Метайе секреты', 'metayer-secrets'), category: 'nina-metayer', author: 'EnVols', readTime: 5, image: '/images/articles/metayer-secrets.webp', tags: ['советы', 'мусс', 'соль'], sourceUrl: 'https://www.en-vols.com/en/taste/gastronomy/nina-metayer-baking-secrets-2/', date: '2025-05-01', sourceLabel: 'EnVols' },
  { id: 'metayer-salt-fruit', title: 'Нина Метайе: соль, мусс и уважение к фрукту', excerpt: 'Три профессиональных секрета в расширенном разборе: не перевзбивать, солить, не мучить продукт.', content: body('Метайе соль фрукт', 'metayer-salt-fruit'), category: 'nina-metayer', author: 'EnVols, Nina Metayer', readTime: 3, image: '/images/articles/metayer-salt-fruit.webp', tags: ['соль', 'мусс', 'фрукты'], sourceUrl: 'https://www.tasteandflavors.com/nina-metayer/', date: '2025-05-10', updatedAt: '2026-09-16', sourceLabel: 'Taste and Flavors' },
  { id: 'tech-glossary-cap', title: 'Словарь французского кондитера — как читать карты CAP', excerpt: 'Что означают détrempe, abaisser, dessécher и dresser à la poche. Французские термины для слоёного и заварного теста с переводом и упражнениями.', content: body('Словарь французского кондитера — как читать карты CAP', 'tech-glossary-cap'), category: 'techniques', author: 'Patisserie Russe — учебная редакция', readTime: 5, image: '/images/articles/tech-glossary-cap.webp', tags: ['словарь', 'CAP Pâtissier', 'французские термины', 'détrempe', 'dessécher', 'dresser'], sourceUrl: 'https://www.hotellerie-restauration.ac-versailles.fr/IMG/pdf/Lexique_termes_cuisine_V1_7_F_Cecconi_2011.pdf', date: '2025-05-20', updatedAt: '2027-01-01', sourceLabel: 'Académie de Versailles · Lexique de termes professionnels' },
  { id: 'grolet-raspberry-rose', title: 'Raspberry Rose от Гроле: ягода, которую только что сорвали', excerpt: 'Полная сборка фирменной малины Гроле: ванильный ганаш, малиновый гель без блендера, песочное тесто, финансье и эффект влажной кожуры.', content: body('Raspberry Rose от Гроле: ягода, которую только что сорвали', 'grolet-raspberry-rose'), category: 'cedric-grolet', author: 'PastryClass, Cedric Grolet references', readTime: 3, image: '/images/articles/grolet-raspberry-rose.webp', tags: ['малина', 'Raspberry Rose', 'малиновая роза', 'роза', 'ваниль', 'ганаш', 'обманка', 'велюр'], sourceUrl: 'https://mypastryclass.com/blogs/articles/cedric-grolet-teaches-fruits-nuts-and-flowers', date: '2025-06-01', sourceLabel: 'PastryClass' },
  { id: 'ansel-dka', title: 'DKA: техническая карта kouign-amann от Доминика Анселя', excerpt: 'Слоение, блок масла, сахар, карамельная корка и контроль температуры для бретонской выпечки.', content: body('Ансель DKA', 'ansel-dka'), category: 'dominique-ansel', author: 'Frenchly, Dominique Ansel Bakery', readTime: 3, image: '/images/articles/ansel-dka.webp', tags: ['DKA', 'kouign-amann', 'ламинация'], sourceUrl: 'https://frenchly.us/dominique-ansel-kouign-amann-dka-recipe/', date: '2025-06-10', updatedAt: '2026-09-16', sourceLabel: 'Frenchly' },
  { id: 'tech-choux', title: 'Заварное тесто для эклеров и шу — как проверить густоту', excerpt: 'Сколько яиц добавить в pâte à choux, что искать на лопатке и как по разрезу понять, почему эклер осел. Три проверки до выпечки и две после.', content: body('Заварное тесто для эклеров и шу — как проверить густоту', 'tech-choux'), category: 'techniques', author: 'Кристоф Адам, Иджинио Массари, King Arthur Baking', readTime: 5, image: '/images/articles/tech-choux.webp', tags: ['заварное тесто', 'pâte à choux', 'эклеры', 'профитроли', 'шу', 'panade'], date: '2025-06-20', updatedAt: '2027-01-01', sourceUrl: 'https://www.italiangourmet.it/ricette/bigne-morbido-alla-francese-di-iginio-massari/', sourceLabel: 'Иджинио Массари · Bignè morbido alla francese' },
  { id: 'lignac-equinoxe', title: 'Сириль Линьяк и Equinoxe: ваниль, speculoos и соленая карамель', excerpt: 'Перевод-разбор фирменного пирожного: почему минимализм работает, как карамельный центр держит композицию.', content: body('Линьяк Equinoxe', 'lignac-equinoxe'), category: 'cyril-lignac', author: 'La Pâtisserie Cyril Lignac, Académie du Goût', readTime: 3, image: '/images/articles/lignac-equinoxe.webp', tags: ['Equinoxe', 'эквинокс', 'равноденствие', 'ваниль', 'карамель', 'speculoos'], sourceUrl: 'https://lapatisseriecyrillignac.com/en/pastries/20-equinoxe-lignac.html', date: '2025-07-01', sourceLabel: 'La Pâtisserie Cyril Lignac' },
  { id: 'mercotte-anglaise', title: 'Меркотт: заварной английский крем 85°C, плоский венчик и контроль желтка', excerpt: 'Технологическая карта: почему нельзя кипятить, как проверить наппа, зачем нужен плоский венчик.', content: body('Меркотт английский крем', 'mercotte-anglaise'), category: 'mercotte', author: 'Mercotte, CAP, Elle & Vire', readTime: 5, image: '/images/articles/mercotte-anglaise.webp', tags: ['английский крем', 'венчик', 'наппа', '85°C'], sourceUrl: 'https://www.mercotte.fr/category/les-bases/', date: '2025-07-10', updatedAt: '2026-09-16', sourceLabel: 'Mercotte' },
  { id: 'perret-madeleine-18h', title: 'Франсуа Перре и мадлен Ritz: 18 часов ради одного укуса', excerpt: 'Отдых, влажность, глазурь, второй нагрев и память вкуса в Salon Proust.', content: body('Перре мадлен', 'perret-madeleine-18h'), category: 'francois-perret', author: 'Ritz Paris, François Perret, Instants sucrés au Ritz Paris', readTime: 3, image: '/images/articles/perret-madeleine-18h.webp', tags: ['мадлен', 'Ritz', 'влажность'], sourceUrl: 'https://www.ritzparislecomptoir.com/en/francois-perret', date: '2025-07-20', sourceLabel: 'Ritz Paris Le Comptoir' },
  { id: 'mercotte-macarons', title: 'Меркотт: макарон на итальянской меренге как система контроля', excerpt: 'Выдержанные белки, сироп 117°C, tant-pour-tant, ruban и созревание 24-48 часов.', content: body('Меркотт макарон', 'mercotte-macarons'), category: 'mercotte', author: 'Mercotte, Elle & Vire', readTime: 5, image: '/images/articles/mercotte-macarons.webp', tags: ['макарон', 'меренга', '117°C'], sourceUrl: 'https://www.elle-et-vire.com/fr/fr/recettes/les-macarons-a-la-meringue-italienne-de-mercotte/', date: '2025-08-01', sourceLabel: 'Elle & Vire' },
  { id: 'tech-mirror-glaze', title: 'Глазурь miroir без пузырей: температура, блендер и замороженный entremets', excerpt: 'Полная диагностика зеркальной глазури: глюкоза, желатин, шоколад, температура 28-32°C.', content: body('Зеркальная глазурь', 'tech-mirror-glaze'), category: 'techniques', author: 'CAP pastry notes', readTime: 3, image: '/images/articles/tech-mirror-glaze.webp', tags: ['глазурь', 'miroir', 'entremets'], sourceUrl: 'https://ecoledepatisserie-boutique.com/fr-us/blogs/patisserie-conseil-professionnel/preparation-cap-patisserie', date: '2025-08-10', sourceLabel: 'CAP pastry notes' },
  { id: 'cuisine-sauces', title: 'Пять материнских соусов французской кухни и их производные', excerpt: 'Чем бешамель отличается от велюте, как получить соус морне и почему голландский расслаивается. Сравнительная таблица и упражнение с двумя сотейниками.', content: body('Пять материнских соусов французской кухни и их производные', 'cuisine-sauces'), category: 'french-cuisine', author: 'Patisserie Russe — учебная редакция', readTime: 5, image: '/images/articles/cuisine-sauces.webp', tags: ['соусы', 'бешамель', 'велюте', 'эспаньоль', 'голландский соус', 'морне', 'roux'], sourceUrl: 'https://www.escoffier.edu/blog/recipes/how-to-make-the-five-mother-sauces/', date: '2025-08-20', updatedAt: '2027-01-01', sourceLabel: 'Auguste Escoffier School · How to Make the 5 Mother Sauces' },
  { id: 'paciello-childhood', title: 'Николя Пачелло: детские сладости, сделанные с точностью дворца', excerpt: 'CinqSens, марбре, флан, Paris-Brest и десерты, которые дают улыбку.', content: body('Пачелло детство', 'paciello-childhood'), category: 'nicolas-paciello', author: 'Journal des Femmes', readTime: 5, image: '/images/articles/paciello-childhood.webp', tags: ['детство', 'пралине', 'шоколад'], sourceUrl: 'https://cuisine.journaldesfemmes.fr/chefs-et-gastronomie/2676605-nicolas-paciello-star-patissiere-tres-discrete/', date: '2025-09-01', sourceLabel: 'Journal des Femmes' },
  { id: 'ansel-time', title: 'Доминик Ансель: время как ингредиент', excerpt: 'Главный урок автора Cronut и DKA: несколько минут могут изменить десерт так же сильно, как соль.', content: body('Ансель время', 'ansel-time'), category: 'dominique-ansel', author: 'Bon Appetit, Spoon University', readTime: 3, image: '/images/articles/ansel-time.webp', tags: ['Cronut', 'DKA', 'время'], sourceUrl: 'https://www.bonappetit.com/people/chefs/article/dominique-ansel-interview', date: '2025-09-10', sourceLabel: 'Bon Appétit' },
  { id: 'tech-feuilletage', title: 'Feuilletage без провалов: почему слоёное тесто не поднимается', excerpt: 'Полная диагностика: детремп, масло для раскатки, простые и двойные туры, выпечка.', content: body('Слоёное тесто', 'tech-feuilletage'), category: 'techniques', author: 'Patisserie Russe — учебная редакция', readTime: 5, image: '/images/articles/tech-feuilletage.webp', tags: ['слоёное тесто', 'масло', 'выпечка'], sourceUrl: 'https://technomitron.aainb.com/techniques-patissieres/la-pate-feuilletee/', date: '2025-09-20', updatedAt: '2026-12-09', sourceLabel: 'Technomitron — Pâte feuilletée' },
  { id: 'tech-creme-pat', title: 'Заварной крем для эклеров — когда снимать с огня', excerpt: 'Как приготовить crème pâtissière, прогреть крахмал и быстро охладить крем. Сравнение рецептов Valrhona и King Arthur Baking, разбор комков и жидкой начинки.', content: body('Заварной крем для эклеров — когда снимать с огня', 'tech-creme-pat'), category: 'techniques', author: 'École Valrhona, King Arthur Baking, America’s Test Kitchen', readTime: 5, image: '/images/articles/tech-creme-pat.webp', tags: ['заварной крем', 'crème pâtissière', 'эклеры', 'ваниль', 'крахмал', 'желтки'], date: '2025-10-01', updatedAt: '2027-01-01', sourceUrl: 'https://www.valrhona.com/fr/l-ecole-valrhona/decouvrir-l-ecole-valrhona/lexique-du-chocolat/creme-patissiere', sourceLabel: 'École Valrhona · Crème pâtissière' },
  {
    id: 'cuisine-brigade',
    title: 'Кухонная бригада французского ресторана по Эскоффье',
    excerpt: 'Как работает brigade de cuisine, кто отвечает за десерты и когда начинать сборку. Два меню из книги Эскоффье 1903 года и практикум для кондитера.',
    content: body('Кухонная бригада', 'cuisine-brigade'),
    category: 'french-cuisine',
    author: 'Огюст Эскоффье, Le Guide Culinaire · Библиотека Конгресса США',
    readTime: 5,
    image: '/images/articles/cuisine-brigade.webp',
    tags: ['кухонная бригада', 'brigade de cuisine', 'Эскоффье', 'кондитер', 'chef de partie'],
    sourceUrl: 'https://fr.wikisource.org/wiki/Le_guide_culinaire/Annexe',
    date: '2025-10-10', updatedAt: '2027-01-01',
    sourceLabel: 'Le Guide Culinaire · Annexe (1903)'
  },
  { id: 'michalak-religieuse', title: 'Карамельная религиёз по Мишалаку: полный рецепт', excerpt: 'Детальная инструкция по созданию классического французского десерта от чемпиона мира.', content: body('Мишалак религиёз', 'michalak-religieuse'), category: 'christophe-michalak', author: 'Cook First', readTime: 4, image: '/images/articles/michalak-religieuse.webp', tags: ['религиёз', 'карамель', 'заварное тесто'], sourceUrl: 'https://www.academiedugout.fr/recettes/religieuse-caramel-beurre-sale_4463_2', date: '2025-10-20', updatedAt: '2026-09-16', sourceLabel: 'Académie du Goût' },
  { id: 'couvreur-millefeuille', title: 'Янн Куврер: мильфей, который едят ложкой', excerpt: 'Перевод-конспект о фирменном ванильном mille-feuille, kouign-amann-тесте и лёгком креме.', content: body('Куврер мильфей', 'couvreur-millefeuille'), category: 'yann-couvreur', author: 'Gault&Millau, PastryClass', readTime: 5, image: '/images/articles/couvreur-millefeuille.webp', tags: ['мильфей', 'ваниль', 'хруст'], sourceUrl: 'https://fr.gaultmillau.com/en/news/yann-couvreur-en-5-patisseries', date: '2025-11-01', updatedAt: '2026-09-16', sourceLabel: 'Gault&Millau' },
  { id: 'heitzler-seasonality', title: 'Клер Эйцлер: почему клубника зимой — это не клубника', excerpt: 'Как сезонность меняет аромат, кислоту и текстуру фрукта, и что это значит для рецепта.', content: body('Эйцлер сезонность', 'heitzler-seasonality'), category: 'claire-heitzler', author: 'Chefs for Impact, Valrhona', readTime: 3, image: '/images/articles/heitzler-seasonality.webp', tags: ['сезонность', 'этика', 'фрукты'], sourceUrl: 'https://agriculture.gouv.fr/produits-de-saison', date: '2025-11-10', sourceLabel: 'Chefs for Impact' },
  { id: 'lignac-patisserie-shop', title: 'La Patisserie Cyril Lignac: как высокая выпечка стала соседской', excerpt: 'Конспект по бутику Линьяка и Бенуа Куврана: круассаны, флан, baba au rhum, лимонная тарта и хлеб.', content: body('Линьяк бутик', 'lignac-patisserie-shop'), category: 'cyril-lignac', author: 'David Lebovitz', readTime: 5, image: '/images/articles/lignac-patisserie-shop.webp', tags: ['бутик', 'флан', 'круассан'], sourceUrl: 'https://www.davidlebovitz.com/la-patisserie/', date: '2025-11-20', sourceLabel: 'David Lebovitz' },
  { id: 'felder-alsace', title: 'Эльзасская линия Фельдера: kougelhopf, linzer, streusel и школа рук', excerpt: 'Перевод-конспект о школе Фельдера в Страсбурге и роли региональной выпечки в профессиональной базе.', content: body('Фельдер Эльзас', 'felder-alsace'), category: 'christophe-felder', author: 'Petit Fute, Felder school references', readTime: 5, image: '/images/articles/felder-alsace.webp', tags: ['Эльзас', 'kougelhopf', 'streusel'], sourceUrl: 'https://www.petitfute.co.uk/v458-strasbourg-67000/c1171-sports-loisirs/c1254-hobbies-et-autres-loisirs/c315-cours-de-cuisine/419978-ecole-de-patisserie-de-christophe-felder.html', date: '2025-12-01', sourceLabel: 'Petit Fute' },
  { id: 'paciello-cinqsens', title: 'CinqSens Пачелло: магазин как иммерсивная дегустация ингредиента', excerpt: 'Как строить десерт от сырья: ваниль Таити, сицилийская фисташка, какао Гватемалы.', content: body('Пачелло CinqSens', 'paciello-cinqsens'), category: 'nicolas-paciello', author: 'Journal des Femmes, Frenchefs', readTime: 4, image: '/images/articles/paciello-cinqsens.webp', tags: ['CinqSens', 'ингредиенты', 'фисташка'], sourceUrl: 'https://frenchefs.fr/nicolas-paciello', date: '2025-12-10', sourceLabel: 'Frenchefs' },
  { id: 'ansel-cronut-origin', title: 'Cronut: как 15 пончиков изменили кондитерский мир', excerpt: 'История изобретателя Cronut: кухня размером со стол, вирусная публикация и звонок президента Франции.', content: body('Ансель Cronut', 'ansel-cronut-origin'), category: 'dominique-ansel', author: 'Food and Wine, Bakepedia', readTime: 5, image: '/images/articles/ansel-cronut-origin.webp', tags: ['Cronut', 'биография', 'Нью-Йорк'], sourceUrl: 'https://www.foodandwine.com/chefs/dominique-ansel-leading-light-pastry', date: '2025-12-20', sourceLabel: 'Food and Wine' },
  { id: 'michalak-fantastik', title: 'Мишалак и Fantastik: торт высотой 3 см, потому что рот не шире', excerpt: 'Эргономика десерта: почему чемпион мира буквально измерил свой рот перед созданием фирменного торта.', content: body('Мишалак Fantastik', 'michalak-fantastik'), category: 'christophe-michalak', author: 'HuffPost, Reporter Gourmet', readTime: 5, image: '/images/articles/michalak-fantastik.webp', tags: ['Fantastik', 'эргономика', 'шоколад'], sourceUrl: 'https://reportergourmet.com/en/chef/782-christophe-michalak', date: '2024-09-01', sourceLabel: 'Reporter Gourmet' },
  { id: 'tech-madeleine', title: 'Madeleine: бугорок не магия, а температурный шок', excerpt: 'Почему появляется bosse: холодное тесто, горячая форма, двухэтапная выпечка и металлическая форма.', content: body('Мадлен бугорок', 'tech-madeleine'), category: 'techniques', author: 'BakingLikeAChef, Pardon Your French', readTime: 4, image: '/images/articles/tech-madeleine.webp', tags: ['мадлен', 'bosse', 'температура'], sourceUrl: 'https://www.bakinglikeachef.com/secrets-of-the-madeleine-hump/', date: '2024-09-15', sourceLabel: 'BakingLikeAChef' },
  { id: 'cuisine-galette', title: 'Классическая Galette des Rois: миндальный крем, слоёное тесто, традиция', excerpt: 'Традиционный французский пирог Трёх королей с миндальным кремом и слоёным тестом.', content: body('Galette des Rois', 'cuisine-galette'), category: 'french-cuisine', author: 'Leonce Chenal', readTime: 3, image: '/images/articles/cuisine-galette.webp', tags: ['традиция', 'Galette', 'миндаль'], sourceUrl: 'https://lacuisinedethomas.fr/recettes/galette-des-rois-frangipane-christophe-michalak/', date: '2024-10-01', sourceLabel: 'La Cuisine de Thomas' },
  { id: 'cuisine-sauces-history', title: 'История французских соусов от Карема до Эскоффье', excerpt: 'Почему у Карема четыре больших соуса, а в современных школах пять материнских. Читаем статьи о бешамеле, аллеманде и голландском соусе в издании 1903 года.', content: body('История французских соусов от Карема до Эскоффье', 'cuisine-sauces-history'), category: 'french-cuisine', author: 'Patisserie Russe — учебная редакция', readTime: 6, image: '/images/articles/cuisine-sauces-history.webp', tags: ['история кухни', 'Карем', 'Эскоффье', 'материнские соусы', 'аллеманд'], sourceUrl: 'https://fr.wikisource.org/wiki/Le_guide_culinaire/Sauces', date: '2024-10-15', updatedAt: '2027-01-01', sourceLabel: 'Le Guide culinaire · Sauces, 1903' },
  { id: 'recipe-pecan-chocolate-creme-brulee', title: 'Entremets «пекан, шоколад и крем-брюле»: профессиональная учебная технология', excerpt: 'Пралине пекан, шоколадный biscuit, insert крем-брюле и ганаш montée на открытых профессиональных базах без ложной авторской атрибуции.', content: body('recipe-pecan-chocolate-creme-brulee', 'recipe-pecan-chocolate-creme-brulee'), category: 'recipes', author: 'Cacao Barry, Valrhona', readTime: 4, image: '/images/articles/hero-pecan-chocolate-creme-brulee.webp', tags: ['рецепт', 'пекан', 'шоколад', 'крем-брюле', 'entremets'], sourceUrl: 'https://www.cacao-barry.com/fr-FR/le-guide-des-recettes', date: '2024-11-01', sourceLabel: 'Cacao Barry — Le Guide des Recettes' },
  { id: 'tech-macaronage', title: 'Техника макаронаж: искусство идеального теста для макарон', excerpt: 'Секреты складывания теста: сбор и переворачивание, тест с лентой, проверка поверхности.', content: body('Макаронаж', 'tech-macaronage'), category: 'techniques', author: 'Pastry Expertise', readTime: 4, image: '/images/articles/tech-macaronage.webp', tags: ['макаронаж', 'макарон', 'техника'], sourceUrl: 'https://ecoledepatisserie-boutique.com/fr-us/blogs/patisserie-conseil-professionnel/preparation-cap-patisserie', date: '2024-11-15', updatedAt: '2026-09-16', sourceLabel: 'CAP pastry notes' },
  // === НОВЫЕ СТАТЬИ (апрель 2026) ===
  { id: 'adam-eclair', title: 'Кристоф Адам: эклер как холст — цвет, глянец и 200 вариаций', excerpt: 'Основатель L\'Éclair de Génie о том, почему эклер стал главным десертом десятилетия и как из классики сделать арт-объект.', content: body('Кристоф Адам эклер', 'adam-eclair'), category: 'techniques', author: 'L\'Éclair de Génie, Vogue France', readTime: 5, image: '/images/articles/adam-eclair.webp', tags: ['эклер', 'глазурь', 'цвет'], sourceUrl: 'https://www.bakersjournal.com/interview-with-chef-christophe-adam-on-inspiration-and-eclairs-7517/', date: '2024-12-01', sourceLabel: 'Bakers Journal' },
  { id: 'tech-tempering-chocolate', title: 'Темперирование шоколада: кривая, кристаллы и глянец', excerpt: 'Полная технологическая карта: кривая темперирования для тёмного, молочного и белого шоколада. Метод стола, метод посева, микрио.', content: body('Темперирование шоколада', 'tech-tempering-chocolate'), category: 'techniques', author: 'Valrhona Professional, École Valrhona', readTime: 4, image: '/images/articles/tech-tempering-chocolate.webp', tags: ['темперирование', 'шоколад', 'кристаллы', 'Valrhona'], sourceUrl: 'https://www.valrhona.com/en/l-ecole-valrhona/discover-l-ecole-valrhona/chocolate-terminology/tempering-chocolate', date: '2024-12-15', sourceLabel: 'École Valrhona' },
  { id: 'herme-fetish-flavors', title: 'Пьер Эрме: пять вкусов, которые он называет своими', excerpt: 'Роза-личи-малина, белый трюфель-ваниль, карамель с солью, маття и умами из соевого соуса — философия подписных вкусов шефа.', content: body('Эрме фирменные вкусы', 'herme-fetish-flavors'), category: 'pierre-herme', author: 'PH10, Maison Pierre Hermé Paris', readTime: 4, image: '/images/articles/herme-fetish-flavors.webp', tags: ['Эрме', 'Испахан', 'ваниль', 'маття'], sourceUrl: 'https://english.aawsat.com/varieties/5265238-macarons-used-bore-me-says-french-pioneer-pierre-herme', date: '2024-01-15', updatedAt: '2026-09-16', sourceLabel: 'AFP' },
  { id: 'grolet-walnut', title: 'Гроле: орех грецкий — как сделать жёсткий продукт нежным', excerpt: 'Технологическая карта десерта Noix: скорлупа из молочного шоколада, пралине из грецкого ореха, мягкий ганаш и текстура, которую невозможно ожидать.', content: body('Гроле грецкий орех', 'grolet-walnut'), category: 'cedric-grolet', author: 'PastryClass, Cedric Grolet references', readTime: 4, image: '/images/articles/grolet-walnut.webp', tags: ['орех', 'пралине', 'ганаш', 'обманка'], sourceUrl: 'https://www.theworlds50best.com/stories/News/cedric-grolet-worlds-best-pastry-chef.html', date: '2024-02-01', updatedAt: '2026-09-16', sourceLabel: "World's 50 Best" },
  { id: 'tech-ganache-types', title: 'Шоколадный ганаш — пропорции для начинки и взбивания', excerpt: 'Как приготовить ганаш для прослойки торта, взбитого крема и конфет. Расчёт ингредиентов по виду шоколада, порядок смешивания и признаки расслоения.', content: body('Шоколадный ганаш — пропорции для начинки и взбивания', 'tech-ganache-types'), category: 'techniques', author: 'Patisserie Russe — учебная редакция', readTime: 6, image: '/images/articles/tech-ganache-types.webp', tags: ['ганаш', 'взбитый ганаш', 'ganache montée', 'шоколадный крем', 'эмульсия', 'пропорции ганаша'], date: '2024-02-15', updatedAt: '2027-01-01', sourceUrl: 'https://www.valrhona.com/fr/l-ecole-valrhona/decouvrir-l-ecole-valrhona/lexique-du-chocolat/ganache-chocolat', sourceLabel: 'École Valrhona · Ganache au chocolat' },
  { id: 'kayser-sourdough-pastry', title: 'Эрик Кайзер: закваска в хлебе, бриоши и круассанах', excerpt: 'Жидкая и плотная закваска, расчёт гидратации и смешанная ферментация: сравнение открытых уроков Maison Kayser и технологические границы.', content: body('Эрик Кайзер закваска', 'kayser-sourdough-pastry'), category: 'techniques', author: 'Maison Kayser Academy, De Vuyst et al.', readTime: 4, image: '/images/articles/kayser-sourdough-pastry.webp', tags: ['закваска', 'бриошь', 'Кайзер', 'хлеб'], sourceUrl: 'https://maison-kayser.com/cours/faites-votre-propre-levain-naturel-en-suivant-la-recette-deric-kayser/', date: '2024-03-01', updatedAt: '2026-12-09', sourceLabel: 'Maison Kayser Academy' },
  { id: 'tech-entremets-assembly', title: 'Как собрать муссовый торт — размер вставки и порядок слоёв', excerpt: 'Прямая и обратная сборка антреме на примерах Valrhona и Chef Philippe. Как рассчитать зазор для мусса, вынуть торт из формы и нанести глазурь.', content: body('Как собрать муссовый торт — размер вставки и порядок слоёв', 'tech-entremets-assembly'), category: 'techniques', author: 'Patisserie Russe — учебная редакция', readTime: 6, image: '/images/articles/tech-entremets-assembly.webp', tags: ['муссовый торт', 'антреме', 'entremets', 'вставка', 'обратная сборка', 'глазурь'], date: '2024-03-15', updatedAt: '2027-01-01', sourceUrl: 'https://www.valrhona.com/fr/vous-inspirer/recettes/toutes-nos-recettes/prali-intensia-entremets', sourceLabel: 'École Valrhona · Prali Intensia' },
  { id: 'conticini-texture-first', title: 'Контисини: текстура важнее вкуса — почему он так думает', excerpt: 'Философский разбор подхода Контисини: почему первым работает тактильное ощущение, и только потом приходит вкус.', content: body('Контисини текстура', 'conticini-texture-first'), category: 'philippe-conticini', author: 'So Good Magazine, Fou de Pâtisserie', readTime: 4, image: '/images/articles/conticini-texture-first.webp', tags: ['текстура', 'Контисини', 'философия'], sourceUrl: 'https://fr.gaultmillau.com/en/news/philippe-conticini-en-5-desserts', date: '2024-04-01', sourceLabel: 'Gault&Millau' },
  { id: 'cuisine-fond-brun', title: 'Фон-де-во и фон-брюн: как французский бульон стал основой всей профессиональной кухни', excerpt: 'От обжарки костей до наппирования. Почему жидкость — это не вода, а система вкусов, которую нельзя заменить кубиком.', content: body('Фон-де-во французский', 'cuisine-fond-brun'), category: 'french-cuisine', author: 'Escoffier, Auguste Escoffier School', readTime: 4, image: '/images/articles/cuisine-fond-brun.webp', tags: ['фон-де-во', 'бульон', 'Эскоффер', 'соус'], sourceUrl: 'https://escoffierathome.com/recipes/4-fond-brun-de-veau-brown-veal-stock/', date: '2024-04-15', sourceLabel: 'Escoffier At Home' },
  { id: 'metayer-world-best-2023', title: 'Нина Метайе — World Pastry Chef 2023 (UIBC): история и работы', excerpt: 'Карьера от Troisgros до Accents, первая женщина с этим титулом за 10 лет — что стоит за победой и как выглядят её ключевые десерты.', content: body('Метайе лучший кондитер мира', 'metayer-world-best-2023'), category: 'nina-metayer', author: "World's 50 Best, Le Chef Magazine", readTime: 5, image: '/images/articles/metayer-world-best-2023.webp', tags: ['Метайе', 'лучший кондитер', '2023', 'биография'], sourceUrl: 'https://www.theworlds50best.com/stories/News/nina-metayer-worlds-best-pastry-chef-2024-interview.html', date: '2024-05-01', sourceLabel: "World's 50 Best" },
  { id: 'tech-sugar-work', title: 'Работа с сахаром: тянутый, дутый и литой — три языка кондитерского искусства', excerpt: 'Стадии варки сахара, температуры, изомальт, техника сатинирования и практика дутья. С чего начинать и каких ошибок не простит сахар.', content: body('Работа с сахаром', 'tech-sugar-work'), category: 'techniques', author: 'École Ferrandi, MOF Pastry references', readTime: 4, image: '/images/articles/tech-sugar-work.webp', tags: ['сахар', 'изомальт', 'дутый сахар', 'украшения'], sourceUrl: 'https://www.escoffier.edu/blog/baking-pastry/sugar-sculpting-explained/', date: '2024-05-15', sourceLabel: 'Auguste Escoffier School' },
  {
    id: 'tech-mousse-stability',
    title: 'Шоколадный мусс без желатина — как проверить устойчивость',
    excerpt: 'Сравниваем муссы на ганаше и английском креме по картам Cacao Barry и Valrhona. Когда измерять температуру и как проверить текстуру после охлаждения.',
    content: body('Устойчивость мусса', 'tech-mousse-stability'),
    category: 'techniques',
    author: 'Cacao Barry, École Valrhona, INRAE',
    readTime: 5,
    image: '/images/articles/tech-mousse-stability.webp',
    tags: ['мусс', 'шоколадный мусс', 'устойчивость', 'желатин', 'ганаш', 'английский крем'],
    date: '2024-06-01', updatedAt: '2027-01-01',
    sourceUrl: 'https://www.cacao-barry.com/fr-FR/chocolat-recette/2209/mousse-a-base-ganache',
    sourceLabel: 'Cacao Barry · Mousse à base de ganache'
  },

  { id: 'genin-autodidact', title: 'Жак Жени: независимый путь шоколатье и кондитера', excerpt: 'Документируемый профессиональный путь, свежие ганаши, карамель и мильфей без сенсационной неподтверждённой легенды.', content: body('Жак Жени путь', 'genin-autodidact'), category: 'jacques-genin', author: 'Jacques Genin, Académie du Goût', readTime: 4, image: '/images/articles/genin-autodidact.webp', tags: ['биография', 'автодидакт', 'шоколад', 'Марэ'], sourceUrl: 'https://www.academiedugout.fr/chefs/jacques-genin_204374', date: '2024-06-15', updatedAt: '2026-09-16', sourceLabel: 'Académie du Goût — Jacques Genin' },

  { id: 'genin-millefeuille', title: 'Мильфей Жака Жени: почему сборка à la minute решает всё', excerpt: 'Документированный принцип свежего монтажа, ламинация, крем и контроль хруста без вымышленной авторской рецептуры.', content: body('Жак Жени мильфей', 'genin-millefeuille'), category: 'jacques-genin', author: 'Patisserie Russe — учебная редакция', readTime: 3, image: '/images/articles/genin-millefeuille.webp', tags: ['мильфей', 'карамель', 'freshness', 'Париж'], sourceUrl: 'https://lhonoremagazine.com/2020/07/01/jacques-genin-le-chocolat-passion/', date: '2024-07-01', updatedAt: '2026-12-09', sourceLabel: 'L\'Honoré — Jacques Genin, le chocolat passion' },

  { id: 'herme-architecture-taste', title: 'Эрме в Гарварде: лекция об архитектуре вкуса, соль и Испахан', excerpt: 'Как четвёртое поколение кондитеров из Эльзаса превратило соль в инструмент баланса, а болгарская розовая трапеза 1987 года создала главный десерт эпохи.', content: body('Эрме архитектура вкуса', 'herme-architecture-taste'), category: 'pierre-herme', author: 'The Talks, Michelin Guide, La Liste', readTime: 3, image: '/images/articles/herme-architecture-taste.webp', tags: ['Испахан', 'соль', 'вкус', 'Гарвард', 'архитектура'], sourceUrl: 'https://the-talks.com/interview/pierre-herme/', date: '2024-07-15', updatedAt: '2026-09-16', sourceLabel: 'The Talks' },

  { id: 'conticini-paris-brest-iconic', title: 'Контисини: Париж-Брест, верин и почему шоколадные крокеты 1986 года изменили французскую кондитерскую', excerpt: 'Пять ключевых десертов — пять этапов пути от La Table d\'Anvers до La Pâtisserie des Rêves: как один повар переосмыслил классику через эмоцию.', content: body('Контисини Париж-Брест иконы', 'conticini-paris-brest-iconic'), category: 'philippe-conticini', author: 'Gault&Millau, Maison.com, Raids Pâtisseries', readTime: 4, image: '/images/articles/conticini-paris-brest-iconic.webp', tags: ['Париж-Брест', 'верин', 'история', 'эмоция', 'La Table d\'Anvers'], sourceUrl: 'https://fr.gaultmillau.com/en/news/philippe-conticini-en-5-desserts', date: '2024-08-01', sourceLabel: 'Gault&Millau' },

  { id: 'couvreur-canal-biography', title: 'Янн Куврер: лис, Канал Сен-Мартен и путь из Eden Rock в Майами', excerpt: 'Как бывший шеф-кондитер Prince de Galles открыл бутик у канала и стал символом нового парижского кондитерского движения — через сезонность и честный вкус.', content: body('Куврер лис биография', 'couvreur-canal-biography'), category: 'yann-couvreur', author: 'Le JDD, Wikipedia, Galeries Lafayette', readTime: 4, image: '/images/articles/couvreur-canal-biography.webp', tags: ['биография', 'лис', 'Canal Saint-Martin', 'сезонность'], sourceUrl: 'https://www.lejdd.fr/culture/yann-couvreur-le-chef-patissier-qui-exporte-son-talent-aux-quatre-coins-du-monde-154676', date: '2024-08-15', sourceLabel: 'Le JDD' },

  { id: 'perret-ritz-notebook', title: 'Перре: «правильный сахар» — мильфей, который носят в руке, и лучшая кондитерская мира', excerpt: 'Как шеф-кондитер Ritz Paris превратил мадлен Salon Proust в бренд мирового уровня и почему La Liste назвала его бутик лучшим в мире в 2024 году.', content: body('Перре Ritz записная книжка', 'perret-ritz-notebook'), category: 'francois-perret', author: 'Gault&Millau, Ritz Paris Le Comptoir, Meet & Match', readTime: 3, image: '/images/articles/perret-ritz-notebook.webp', tags: ['Ritz', 'мадлен', 'мильфей', 'La Liste', 'лучшая кондитерская'], sourceUrl: 'https://fr.gaultmillau.com/en/news/francois-perret-en-5-desserts', date: '2024-09-01', updatedAt: '2026-09-16', sourceLabel: 'Gault&Millau' },

  // === КОНТЕНТ-СТРАТЕГИЯ (апрель 2026) — по аудиту ===

  { id: 'stohrer-1730', title: 'Maison Stohrer 1730: старейшая кондитерская Парижа, пережившая Наполеона, революцию и две войны', excerpt: '1730 год, парижская мастерская Stohrer и легенды о классических десертах: что подтверждает сам дом и что остаётся историческим вопросом.', content: body('Maison Stohrer 1730: старейшая кондитерская Парижа, переживш', 'stohrer-1730'), category: 'histoire-culinaire', author: 'stohrer.fr, The Parisian Guide, France Today', readTime: 3, image: '/images/articles/stohrer-1730.webp', tags: ['Stohrer', 'история', 'баба-о-ром', '1730', 'Rue Montorgueil'], sourceUrl: 'https://stohrer.fr/notre-maison/', date: '2023-10-01', updatedAt: '2026-11-08', sourceLabel: 'Maison Stohrer' },

  { id: 'laduree-1862', title: 'Ladurée: от парижской булочной 1862 года к двойному макарону', excerpt: 'Булочная Ladurée открылась в 1862 году, после пожара стала кондитерской; роль Жанны Сушар и дальнего родственника основателя Пьера Дефонтеня.', content: body('Ladurée 1862: как пожар, женщина с идеей и внук с кремом соз', 'laduree-1862'), category: 'histoire-culinaire', author: 'Wikipedia, Paris.zagranitsa.com', readTime: 3, image: '/images/articles/laduree-1862.webp', tags: ['Ladurée', 'макарон', 'история', '1862', 'Пьер Эрме'], sourceUrl: 'https://laduree.com/pages/histoire-laduree', date: '2023-11-01', updatedAt: '2026-11-08', sourceLabel: 'Wikipedia' },

  { id: 'careme-first-celebrity-chef', title: 'Антонен Карем: первый звёздный шеф, который кормил Наполеона', excerpt: 'Антонен Карем, кондитерская архитектура и печатные книги; почему не все приписываемые ему изобретения документированы.', content: body('Антонен Карем: первый звёздный шеф, который кормил Наполеона', 'careme-first-celebrity-chef'), category: 'histoire-culinaire', author: 'NPR, National Geographic, Britannica', readTime: 4, image: '/images/articles/careme-first-celebrity-chef.webp', tags: ['Антонен Карем', 'история', 'XIX век', 'Наполеон', 'мать-соусы'], sourceUrl: 'https://gallica.bnf.fr/accueil/fr/html/surprenante-patisserie', date: '2023-12-01', updatedAt: '2026-11-08', sourceLabel: 'NPR' },

  { id: 'croissant-history', title: 'Круассан: венский Kipfel, Париж и легенда 1683 года', excerpt: 'Древний Kipfel, венская пекарня Занга в Париже 1839 года и формирование слоёного круассана; история 1683 года — легенда.', content: body('История круассана: не французский, не из Парижа — и всё равн', 'croissant-history'), category: 'histoire-culinaire', author: 'ICE, Taste and Travel, Sortir à Paris', readTime: 5, image: '/images/articles/croissant-history.webp', tags: ['круассан', 'история', 'ламинирование', 'венуазри', 'Август Занг'], sourceUrl: 'https://www.news.uliege.be/cms/c_9704828/en/les-grands-mythes-de-la-gastronomie-l-histoire-du-croissant', date: '2023-01-15', updatedAt: '2026-11-08', sourceLabel: 'ICE Culinary School' },

  { id: 'escoffier-biography', title: 'Огюст Эскоффье и персики Мельба в двух его книгах', excerpt: 'От Savoy до Carlton и первого издания Le Guide culinaire. Как менялись персики Мельба между 1903 и 1934 годами и как работала большая кухонная бригада.', content: body('Огюст Эскоффье и персики Мельба в двух его книгах', 'escoffier-biography'), category: 'histoire-culinaire', author: 'Patisserie Russe — учебная редакция', readTime: 6, image: '/images/articles/escoffier-biography.webp', tags: ['Эскоффье', 'персики Мельба', 'Le Guide culinaire', 'Ma cuisine', 'бригада'], sourceUrl: 'https://www.musee-escoffier.com/auguste-escoffier', date: '2023-02-01', updatedAt: '2027-01-01', sourceLabel: 'Musée Escoffier · Auguste Escoffier' },

  { id: 'brillat-savarin', title: 'Бриллья-Саварен: «Скажи мне, что ты ешь» — философ, написавший гастрономию', excerpt: 'Как Physiologie du goût связала философию и гастрономию: osmazôme Брийя-Саварена не равен научному открытию умами Икэды.', content: body('Бриллья-Саварен философ вкуса', 'brillat-savarin'), category: 'histoire-culinaire', author: 'Physiologie du Goût, Britannica', readTime: 3, image: '/images/articles/brillat-savarin.webp', tags: ['Бриллья-Саварен', 'история', 'философия', 'XIX век', 'гастрономия'], sourceUrl: 'https://www.inrae.fr/actualites/quest-ce-que-saveur-umami', date: '2023-03-01', updatedAt: '2026-11-08', sourceLabel: 'Britannica' },

  { id: 'paris-brest-race-dessert', title: 'Paris-Brest: десерт для велогонки, который пережил её на 100 лет', excerpt: 'Луи Дюран, Мезон-Лаффит и кондитерская история Paris-Brest, обычно датируемая 1910 годом.', content: body('Paris-Brest история велогонка', 'paris-brest-race-dessert'), category: 'histoire-culinaire', author: 'ICE Culinary, PBP History', readTime: 4, image: '/images/articles/paris-brest-race-dessert.webp', tags: ['Paris-Brest', 'история', 'Луи Дюран', 'велогонка', 'Контисини'], sourceUrl: 'https://www.academiedugout.fr/articles/paris-brest-un-gateau-mythique-et-mysterieux_3238', date: '2023-04-01', updatedAt: '2026-11-08', sourceLabel: 'Académie du Goût — histoire du Paris-Brest' },

  { id: 'creme-brulee-dispute', title: 'Крем-брюле: Франция, Англия и Каталония — кто изобрёл и как это доказать', excerpt: 'Французский Массиало, британский Trinity burnt cream и каталонские кремы: как различать документы и легенду об изобретении.', content: body('Крем-брюле история спор', 'creme-brulee-dispute'), category: 'histoire-culinaire', author: 'Taste and Travel, ICE Culinary', readTime: 4, image: '/images/articles/creme-brulee-dispute.webp', tags: ['крем-брюле', 'история', 'Каталония', 'Тринити', 'спор'], sourceUrl: 'https://www.trin.cam.ac.uk/about/historical-overview/trinity-burnt-cream/', date: '2023-05-01', updatedAt: '2026-11-08', sourceLabel: 'Europe 1 — histoire de la crème brûlée' },

  { id: 'patissiers-guild-medieval', title: 'Цехи кондитеров: как Средние века создали профессию — и почему их след есть в CAP Pâtissier', excerpt: 'Средневековые цехи pâtissiers, мясная выпечка, обучение и современные государственные дипломы без ложной непрерывности уставов.', content: body('Цехи кондитеров история Средние века', 'patissiers-guild-medieval'), category: 'histoire-culinaire', author: 'Histoire de la Pâtisserie, Escoffier', readTime: 3, image: '/images/articles/patissiers-guild-medieval.webp', tags: ['история', 'гильдии', 'Средние века', 'CAP', 'confiseurs'], sourceUrl: 'https://gallica.bnf.fr/accueil/fr/html/surprenante-patisserie', date: '2023-06-01', updatedAt: '2026-11-08', sourceLabel: 'France.fr — history of French pastry' },

  { id: 'french-classics-origins', title: 'Истории пяти французских десертов: документы и легенды', excerpt: 'Тарт Татен, баба, эклер, макарон и мильфей: исторические источники и легенды об единственном авторе.', content: body('Tarte Tatin, баба-о-ром, éclair: 5 французских десертов с ре', 'french-classics-origins'), category: 'histoire-culinaire', author: 'Taste and Travel, ICE Culinary School', readTime: 5, image: '/images/articles/french-classics-origins.webp', tags: ['Tarte Tatin', 'éclair', 'мильфей', 'макарон', 'история'], sourceUrl: 'https://www.campus.uliege.be/cms/c_9917930/fr/les-grands-mythes-de-la-gastronomie-la-tarte-des-demoiselles-tatin', date: '2023-07-01', updatedAt: '2026-11-08', sourceLabel: 'Taste and Travel' },

  { id: 'eclair-histoire-complete', title: 'L\'Éclair: от «pain à la duchesse» до L\'Éclair de Génie — полная история', excerpt: 'История эклера и заварного теста: что известно до и после смерти Антонена Карема в 1833 году.', content: body('Эклер история французская кухня', 'eclair-histoire-complete'), category: 'histoire-culinaire', author: 'France Bleu, Inside Lyon, La Bonne Vague, Le Chef, Horsdoeuvre.fr', readTime: 8, image: '/images/articles/eclair-histoire-complete.webp', tags: ['éclair', 'Карем', 'история', 'Fauchon', 'Кристоф Адам', 'pâte à choux', 'XIX век'], sourceUrl: 'https://www.leseclaireurspatissiers.com/eclair', date: '2024-08-01', updatedAt: '2026-11-08', sourceLabel: 'France Bleu' },

  { id: 'millefeuille-histoire', title: 'Мильфей: 729 слоёв, миф о Наполеоне и Seugnot 1867', excerpt: 'Слоёное тесто и французский мильфей: печатные свидетельства и легенды о Наполеоне и Сеньо.', content: body('Мильфей история Наполеон французская патиссери', 'millefeuille-histoire'), category: 'histoire-culinaire', author: 'BoulangerieNet, Luxury Place, france.fr, La Bête à Pain', readTime: 4, image: '/images/articles/millefeuille-histoire.webp', tags: ['мильфей', 'Наполеон', 'история', 'Seugnot', 'pâte feuilletée', 'XVII век'], sourceUrl: 'https://gallica.bnf.fr/accueil/fr/html/surprenante-patisserie', date: '2026-01-10', updatedAt: '2026-11-08', sourceLabel: 'BoulangerieNet' },

  { id: 'opera-gateau-histoire', title: 'Торт «Опера»: Dalloyau, Гавийон и спор об авторстве', excerpt: 'Гавийон из Dalloyau и Ленотр: исторический спор об авторстве Opéra без подтверждённых судебных тяжб.', content: body('Гато Опера история Dalloyau Lenôtre спор', 'opera-gateau-histoire'), category: 'histoire-culinaire', author: 'Europe1, Sortir à Paris, Wikipedia, Les Noces de Jeannette', readTime: 4, image: '/images/articles/opera-gateau-histoire.webp', tags: ['Опера', 'Dalloyau', 'Lenôtre', 'история', 'Гавийон', 'бисквит Жоконд'], sourceUrl: 'https://www.lemonde.fr/disparitions/article/2009/01/09/gaston-lenotre-patissier_1139869_3382.html', date: '2026-01-20', updatedAt: '2026-11-08', sourceLabel: 'Sortir à Paris' },

  { id: 'buche-noel-histoire', title: 'Бюш-де-Ноэль: от старинного полена к рецепту 1890 года', excerpt: 'Чем старый обряд с поленом отличается от кондитерского рулета: опубликованный рецепт Лакама 1890 года.', content: body('Бюш де Ноэль история ритуал рождество', 'buche-noel-histoire'), category: 'histoire-culinaire', author: 'Wikipédia, Mon Grand Est, Aventure Culinaire, Cité du Chocolat Valrhona', readTime: 4, image: '/images/articles/buche-noel-histoire.webp', tags: ['бюш', 'рождество', 'история', 'ритуал', 'XIX век', 'традиция'], sourceUrl: 'https://www.nationalgeographic.fr/histoire/gastronomie-culture-generale-comment-la-buche-est-imposee-sur-la-table-de-noel-recette-buche-de-noel-chocolat', date: '2026-02-01', updatedAt: '2026-11-08', sourceLabel: 'Wikipédia' },

  { id: 'histoire-tartes-francaises', title: 'История французских тартов: от средневековых пирогов до легенды Tatin', excerpt: 'Французские тарты и история Tatin: рассказ о случайной ошибке сестёр историками не подтверждён.', content: body('История французских тартов средние века дариол Татен Бурдалу', 'histoire-tartes-francaises'), category: 'histoire-culinaire', author: 'Wikipédia, Patissiers.pro, 196 Flavors, Tendances-Food', readTime: 4, image: '/images/articles/histoire-tartes-francaises.webp', tags: ['тарт', 'история', 'дариол', 'Татен', 'Бурдалу', 'фланже', 'XIII век'], sourceUrl: 'https://www.academiedugout.fr/articles/la-mysterieuse-histoire-de-la-tarte-tatin_3268', date: '2026-02-15', updatedAt: '2026-11-08', sourceLabel: 'Wikipédia' },

  { id: 'carnaval-culinaire-histoire', title: 'Bugnes и Mardi Gras: история карнавальных пончиков Франции', excerpt: 'Лионские bugnes и региональные пончики Mardi Gras: карнавальные традиции и исторические источники.', content: body('Карем пьесы монтес история XIX кулинарный театр Талейран', 'carnaval-culinaire-histoire'), category: 'histoire-culinaire', author: 'La Bête à Pain, Escoffier School, France Gastronomique', readTime: 4, image: '/images/articles/carnaval-culinaire-histoire.webp', tags: ['Карем', 'история', 'XIX век', 'Талейран', 'pièces montées', 'carnaval', 'театр'], sourceUrl: 'https://www.france.fr/fr/article/specialites-culinaires-lyon/', date: '2026-03-01', updatedAt: '2026-11-08', sourceLabel: 'BnF — Antonin Carême' },

  { id: 'canele-bordeaux-histoire', title: 'Канеле Бордо: история и миф о монахинях', excerpt: 'Регион Новая Аквитания отвергает монастырское происхождение канеле: архивы и археология не подтверждают легенду.', content: body('Канеле Бордо история монахини вино медный моул', 'canele-bordeaux-histoire'), category: 'histoire-culinaire', author: 'La Toque Cuivrée, Wikipédia, La Bête à Pain, La Bonne Vague, Baillardran', readTime: 4, image: '/images/articles/canele-bordeaux-histoire.webp', tags: ['канеле', 'Бордо', 'история', 'монахини', 'ром', 'ваниль', 'медный моул', 'конфрерия'], sourceUrl: 'https://www.nouvelle-aquitaine.fr/le-territoire/produits-de-nouvelle-aquitaine/le-cannele-bordelais', date: '2026-03-15', updatedAt: '2026-11-08', sourceLabel: 'La Toque Cuivrée' },

  { id: 'financier-histoire', title: 'Финансье: ранние рецепты и легенда о кондитере Ласне', excerpt: 'Ранние печатные рецепты financier против поздней легенды об изобретении формы слитка кондитером Ласне.', content: body('Финансье история Нанси визитандинки Ласне Бурса парижская кухня', 'financier-histoire'), category: 'histoire-culinaire', author: 'Wikipédia, La Bête à Pain, La Bonne Vague, ICI France, Monsieur de France', readTime: 4, image: '/images/articles/financier-histoire.webp', tags: ['финансье', 'история', 'Нанси', 'Бурса', 'визитандинки', 'бёр нуазет', 'миндаль'], sourceUrl: 'https://nouvellesgastronomiques.com/dou-vient-le-financier/', date: '2026-04-01', updatedAt: '2026-11-08', sourceLabel: 'Wikipédia' },

  // ── РЕЦЕПТЫ ──────────────────────────────────────────────────────────────────

  {
    id: 'recipe-tarte-citron-meringuee',
    title: 'Тарт о ситрон меренге — тарт с лимонным кремом и итальянской меренгой',
    excerpt: 'Классика французской кондитерской из Meilleur du Chef: хрустящее миндальное тесто, крем из лимона на 82°C и шёлковая меренга, приготовленная при 118°C. Точные пропорции и диагностика ошибок.',
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Philippe',
    readTime: 4,
    image: '/images/articles/recipe-tarte-citron-meringuee.webp',
    tags: ['рецепт', 'тарт', 'лимон', 'меренга', 'pâte sablée'],
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/tartelette-citron-meringuee.html',
    sourceLabel: 'Meilleur du Chef',
    date: '2025-08-15',
    content: body('Тарт о ситрон меренге — тарт с лимонным кремом и итальянской', 'recipe-tarte-citron-meringuee')
  },

  {
    id: 'recipe-paris-brest-classique',
    title: 'Paris-Brest: заварное тесто, пралиновый крем-муслин и хрустящие амандины',
    excerpt: 'Рецепт по Chef Simon и Meilleur du Chef: pâte à choux на молоке и воде, crème mousseline с пралине из фундука, карамелизованные миндальные лепестки. С вариантом Контисини — прячем пралине внутрь.',
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef',
    readTime: 4,
    image: '/images/articles/recipe-paris-brest-classique.webp',
    tags: ['рецепт', 'Paris-Brest', 'choux', 'пралине', 'крем-муслин'],
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/paris-brest--4',
    sourceLabel: 'Chef Simon',
    date: '2025-09-20',
    content: body('Paris-Brest: заварное тесто, пралиновый крем-муслин и хрустя', 'recipe-paris-brest-classique')
  },

  // ── MERCOTTE ────────────────────────────────────────────────────────────────
  { id: 'mercotte-tarte-citron', title: 'Меркотт: тарт с лимоном — кислота, баланс и идеальная меренга', excerpt: 'Разбор классического лимонного тарта: песочное тесто, crème citron без желатина и итальянская меренга с горелкой.', content: body('Меркотт тарт лимон', 'mercotte-tarte-citron'), category: 'mercotte', author: 'Mercotte, CAP pastry notes', readTime: 5, image: '/images/articles/mercotte-tarte-citron.webp', tags: ['тарт', 'лимон', 'меренга', 'крем'], sourceUrl: 'https://www.mercotte.fr/category/les-bases/', date: '2026-04-10', sourceLabel: 'Mercotte' },
  { id: 'mercotte-entremets-system', title: 'Меркотт: энтреме от А до Я — бисквит, мусс, гляссаж, сборка', excerpt: 'Система подготовки к CAP Pâtisserie и домашним энтреме: вкладыш, кольцо, температура зеркальной глазури.', content: body('Меркотт энтреме система', 'mercotte-entremets-system'), category: 'mercotte', author: 'Mercotte, Elle à Table, CAP', readTime: 6, image: '/images/articles/mercotte-entremets-system.webp', tags: ['энтреме', 'мусс', 'гляссаж', 'CAP'], sourceUrl: 'https://www.mercotte.fr/category/entremets/', date: '2026-04-15', updatedAt: '2026-09-16', sourceLabel: 'Mercotte' },

  // ── JACQUES GENIN ────────────────────────────────────────────────────────────
  { id: 'genin-caramel-philosophy', title: 'Жак Жени: философия карамели — горечь, соль, время и терруар', excerpt: 'Как человек без диплома создал лучшую карамель Парижа: почему карамель нельзя спешить и что значит «карамель au beurre salé de Guérande».', content: body('Жак Жени карамель', 'genin-caramel-philosophy'), category: 'jacques-genin', author: 'Paris by Mouth, Food & Sens', readTime: 5, image: '/images/articles/genin-caramel-philosophy.webp', tags: ['карамель', 'соль', 'Guérande', 'терруар'], sourceUrl: 'https://parisbymouth.com/our-guide-to-paris-jacques-genin/', date: '2026-04-20', sourceLabel: 'Paris by Mouth' },
  { id: 'genin-ganache-craft', title: 'Жак Жени и ганаш: шоколад как продукт терруара, а не бренда', excerpt: 'Как Жени выбирает какао-бобы, работает с криолло из Мадагаскара и почему в его ганаше нет лишних ингредиентов.', content: body('Жак Жени ганаш терруар', 'genin-ganache-craft'), category: 'jacques-genin', author: 'Food & Sens, Newtable', readTime: 5, image: '/images/articles/genin-ganache-craft.webp', tags: ['ганаш', 'шоколад', 'терруар', 'криолло'], sourceUrl: 'https://foodandsens.com/made-by-f-and-s/chefs-on-parle-de-vous/jacques-genin-patissier-a-appris-aupres-chefs-de-cuisine/', date: '2026-04-25', sourceLabel: 'Food & Sens' },

  // ── CYRIL LIGNAC ─────────────────────────────────────────────────────────────
  { id: 'lignac-far-breton', title: 'Сириль Линьяк: фар бретон — деревенский десерт с точностью haute pâtisserie', excerpt: 'Учебный разбор фар бретон: соотношение яиц, молока и муки, сухофрукты, температура и зачем нужен высокий бортик формы.', content: body('Линьяк фар бретон', 'lignac-far-breton'), category: 'cyril-lignac', author: 'Cuisine Actuelle (архив), Académie du Goût', readTime: 5, image: '/images/articles/lignac-far-breton.webp', tags: ['фар бретон', 'Бретань', 'яйца', 'простота'], sourceUrl: 'https://app.samsungfood.com/recipes/101d76a937ad60d50ed436929a21fabd0ced42235aa', date: '2026-04-28', updatedAt: '2026-09-16', sourceLabel: 'Cuisine Actuelle — архивная карточка через Samsung Food' },
  { id: 'lignac-kouign-amann', title: 'Сириль Линьяк и Kouign-Amann: карамельная корка, слоёность и соль Бретани', excerpt: 'Полный технологический разбор бретонской классики: дрожжевое тесто, масло, сахар, туры и финальная карамелизация в форме.', content: body('Линьяк куинь-аман', 'lignac-kouign-amann'), category: 'cyril-lignac', author: 'Cyril Lignac, M6', readTime: 3, image: '/images/articles/lignac-kouign-amann.webp', tags: ['kouign-amann', 'Бретань', 'карамель', 'слоёность'], sourceUrl: 'https://actu.m6.fr/divertissement/le-meilleur-patissier-100-bretagne-tout-savoir-sur-lemission-diffusee-ce-jeudi-16-octobre-2025-m6', date: '2026-04-29', updatedAt: '2026-09-16', sourceLabel: 'M6 — Le Meilleur Pâtissier 100% Bretagne' },

  // ── CLAIRE HEITZLER ─────────────────────────────────────────────────────────
  { id: 'heitzler-less-sugar', title: 'Клер Эйцлер: меньше сахара — больше вкуса. Как убрать 30% без потери удовольствия', excerpt: 'Практический разбор методологии: чем компенсировать сладость, как работает кислота, и почему горечь — это не враг.', content: body('Эйцлер меньше сахара', 'heitzler-less-sugar'), category: 'claire-heitzler', author: 'Pastry Arts Magazine, Valrhona', readTime: 5, image: '/images/articles/heitzler-less-sugar.webp', tags: ['сахар', 'баланс', 'кислота', 'горечь'], sourceUrl: 'https://www.valrhona-collection.com/blogs/news/rencontre-cheffe-claire-heitzler', date: '2026-04-30', updatedAt: '2026-09-16', sourceLabel: 'Pastry Arts Magazine' },
  { id: 'heitzler-floral-palette', title: 'Клер Эйцлер: цветочная палитра — жасмин, фиалка, роза в современном десерте', excerpt: 'Как работать с цветочными ароматами без синтетики: натуральные экстракты, свежие лепестки, дистилляция и точный баланс.', content: body('Эйцлер цветочная палитра', 'heitzler-floral-palette'), category: 'claire-heitzler', author: 'Madame Figaro, Pastry Arts Magazine', readTime: 3, image: '/images/articles/heitzler-floral-palette.webp', tags: ['цветы', 'жасмин', 'роза', 'аромат'], sourceUrl: 'https://www.valrhona-collection.com/blogs/news/rencontre-cheffe-claire-heitzler', date: '2026-05-01', sourceLabel: 'Madame Figaro' },

  // ── CHRISTOPHE FELDER ────────────────────────────────────────────────────────
  { id: 'felder-fraisier', title: 'Фрезье Фельдера: классика, которую надо понять до автоматизма', excerpt: 'Пошаговый учебный разбор знакового торта: génoise, crème mousseline, сироп понч, клубника и финальная отделка марципаном.', content: body('Фельдер фрезье', 'felder-fraisier'), category: 'christophe-felder', author: 'Christophe Felder, Patisserie book', readTime: 5, image: '/images/articles/felder-fraisier.webp', tags: ['фрезье', 'генуаз', 'муссилин', 'клубника'], sourceUrl: 'https://www.meilleurduchef.com/fr/recette/fraisier-creme-mousseline.html', date: '2026-05-02', sourceLabel: 'Meilleur du Chef — Fraisier à la crème mousseline' },
  { id: 'felder-biscuit-joconde', title: 'Бисквит «Жоконда» по Фельдеру: структура, техника и рулет Opera', excerpt: 'Почему бисквит «Жоконда» — это не просто тесто, а архитектурный элемент энтреме: миндаль, протеин белка и рулет Опера.', content: body('Фельдер бисквит жоконда', 'felder-biscuit-joconde'), category: 'christophe-felder', author: 'Christophe Felder, Patisserie book', readTime: 3, image: '/images/articles/felder-biscuit-joconde.webp', tags: ['жоконда', 'Опера', 'бисквит', 'миндаль'], sourceUrl: 'https://headbutler.com/reviews/patisserie-mastering-the-fundamentals-of-french-pastry/', date: '2026-05-03', sourceLabel: 'Patisserie — Felder' },

  // ── NICOLAS PACIELLO ─────────────────────────────────────────────────────────
  { id: 'paciello-flan-parisien', title: 'Николя Пачелло: flan parisien — философия простоты и техника без права на ошибку', excerpt: 'Почему главный кондитер парижского паласа Prince de Galles посвятил парижскому флану отдельную страницу в меню: тесто, крем, температура.', content: body('Пачелло флан парижский', 'paciello-flan-parisien'), category: 'nicolas-paciello', author: 'Frenchefs, Journal des Femmes', readTime: 3, image: '/images/articles/paciello-flan-parisien.webp', tags: ['флан', 'Париж', 'простота', 'Prince de Galles'], sourceUrl: 'https://frenchefs.fr/nicolas-paciello', date: '2026-05-04', sourceLabel: 'Frenchefs' },
  { id: 'paciello-praline-art', title: 'Пачелло: пралине как художественный жест — ореховая база, текстура и точность', excerpt: 'Как шеф-кондитер CinqSens работает с пралине: три сорта фундука, карамельные степени, гранулометрия и правило «вкус из сырья».', content: body('Пачелло пралине искусство', 'paciello-praline-art'), category: 'nicolas-paciello', author: 'Frenchefs, So Good Magazine', readTime: 3, image: '/images/articles/paciello-praline-art.webp', tags: ['пралине', 'фундук', 'карамель', 'CinqSens'], sourceUrl: 'https://frenchefs.fr/nicolas-paciello', date: '2025-01-15', sourceLabel: 'Frenchefs' },

  // ── НОВЫЕ СТАТЬИ (до 4 в каждой категории) ────────────────────────────────

  { id: 'michalak-biography', title: 'Кристоф Мишалак: чемпион мира, Plaza Athénée и принцип щедрого десерта', excerpt: 'Биография: Санлис, CAP, 11 лет в Plaza Athénée, победа на Coupe du Monde 2005 и открытие Masterclass.', content: body('Мишалак биография', 'michalak-biography'), category: 'christophe-michalak', author: 'Le Figaro, Reporter Gourmet', readTime: 3, image: '/images/articles/michalak-biography.webp', tags: ['биография', 'чемпион мира', 'Plaza Athénée', 'Fantastik'], sourceUrl: 'https://reportergourmet.com/en/chef/782-christophe-michalak', date: '2025-01-22', updatedAt: '2026-09-16', sourceLabel: 'Reporter Gourmet' },

  { id: 'ansel-cronut', title: 'Ансель после Cronut: токийская лаборатория, концепция невозможного десерта и эволюция', excerpt: 'Что Доминик Ансель придумал после того, как Cronut стал иконой: японский минимализм, физика мороженого и теория «мгновения» в современной пекарне.', content: body('Ансель Cronut', 'ansel-cronut'), category: 'dominique-ansel', author: 'The New York Times, Food52, Dominique Ansel Bakery', readTime: 5, image: '/images/articles/ansel-cronut.webp', tags: ['Токио', 'инновация', 'концепция', 'эволюция'], sourceUrl: 'https://www.dominiqueansel.com/the-creations/', date: '2025-02-01', sourceLabel: 'Dominique Ansel — The Creations' },

  { id: 'perret-madeleine', title: 'Мадлен Перре: beurre noisette, лимонная глазурь и Пруст на витрине Ritz', excerpt: 'Технологический разбор самой знаменитой мадлен Парижа: коричневое масло, мёд акации, температурный шок и 7 евро за штуку.', content: body('Перре мадлен', 'perret-madeleine'), category: 'francois-perret', author: 'Ritz Paris, Madame Figaro', readTime: 5, image: '/images/articles/perret-madeleine.webp', tags: ['мадлен', 'beurre noisette', 'Пруст', 'Ritz'], sourceUrl: 'https://www.ritzparislecomptoir.com/en/francois-perret', date: '2025-02-10', sourceLabel: 'Ritz Paris Le Comptoir' },

  { id: 'metayer-biography', title: "Нина Метайе: FERRANDI, Le Meurice, World Pastry Chef 2023", excerpt: 'Биография лучшего кондитера мира: от Ла-Рошели и Мексики до Мюнхена — через Ferrandi, Le Meurice, Raphaël и Café Pouchkine.', content: body('Метайе биография', 'metayer-biography'), category: 'nina-metayer', author: "World's 50 Best, Le Monde", readTime: 3, image: '/images/articles/metayer-biography.webp', tags: ['биография', 'World\'s Best', 'FERRANDI', 'Délicatisserie'], sourceUrl: 'https://ninametayer.com/cheffe-patissiere/', date: '2025-02-20', sourceLabel: 'Nina Métayer — biographie officielle', updatedAt: '2026-09-16' },

  { id: 'conticini-paris-brest', title: 'Контисини: верин, эмоция и La Table d\'Anvers — революция, которую не заметили', excerpt: 'Как в 1994 году Контисини переизобрёл формат десерта в стеклянном стакане, заложил философию «вкусовой памяти» и сформировал целое поколение французских кондитеров.', content: body('Контисини Париж-Брест', 'conticini-paris-brest'), category: 'philippe-conticini', author: 'Le Monde, Gault&Millau, Omnivore', readTime: 5, image: '/images/articles/conticini-paris-brest.webp', tags: ['верин', 'La Table d\'Anvers', 'философия', 'эмоция', 'история'], sourceUrl: 'https://fr.gaultmillau.com/en/news/philippe-conticini-en-5-desserts', date: '2025-03-01', updatedAt: '2026-09-16', sourceLabel: 'Gault&Millau' },

  { id: 'recipe-canele', title: 'Канеле де Бордо: медные формы, пчелиный воск и двухэтапная выпечка', excerpt: 'Полная технологическая карта бордоского канеле: выдержка теста 48 часов, температурный шок, почти горелая корочка и заварная середина.', content: body('Канеле Бордо', 'recipe-canele'), category: 'recipes', author: 'Confrérie du Canelé, Baillardran', readTime: 4, image: '/images/articles/recipe-canele.webp', tags: ['канеле', 'Бордо', 'ром', 'медные формы'], sourceUrl: 'https://www.baillardran.com/fr/content/7-l-histoire-du-canele', date: '2025-03-10', sourceLabel: 'Baillardran — histoire du canelé' },

  { id: 'couvreur-biography', title: 'Янн Куврер: Tecomah, дворцы, мильфей à la minute и канал Сен-Мартен', excerpt: 'Биография: от Tecomah и дворцов до собственного имени — Eden Rock, Burgundy, Prince de Galles, мильфей à la minute у канала Сен-Мартен.', content: body('Куврер биография', 'couvreur-biography'), category: 'yann-couvreur', author: 'Gault&Millau, Le Figaro', readTime: 3, image: '/images/articles/couvreur-biography.webp', tags: ['биография', 'мильфей', 'feuilletage', 'Tecomah'], sourceUrl: 'https://fr.gaultmillau.com/fr/news/yann-couvreur-en-5-patisseries', date: '2025-03-20', updatedAt: '2026-09-16', sourceLabel: 'Gault&Millau' },


  // ── АУТЕНТИЧНЫЕ ФРАНЦУЗСКИЕ РЕЦЕПТЫ ──────────────────────────────────────

  { id: 'recipe-tarte-tatin', title: 'Классический Тарт Татен (Tarte Tatin): Аутентичный французский рецепт с карамелью', excerpt: 'Полная технологическая карта классической тарт Татен: сухой карамель, двухэтапная выпечка, демуляж без потерь. История из Ламотт-Бёврон, которая стала символом французского десерта.', content: body('Тарт Татен', 'recipe-tarte-tatin'), category: 'recipes', author: 'Meilleur du Chef, Confrérie du Tarte Tatin', readTime: 5, image: '/images/articles/recipe-tarte-tatin.webp', tags: ['тарт татен', 'яблоки', 'карамель', 'pâte brisée', 'Солонь'], date: '2026-05-05', sourceUrl: 'https://www.meilleurduchef.com/en/recipe/tarte-tatin-apple.html', sourceLabel: 'Meilleur du Chef' },

  { id: 'recipe-creme-brulee', title: 'Идеальный Крем-брюле: Классический французский рецепт с ванилью и карамельной корочкой', excerpt: 'Исчерпывающий рецепт классического crème brûlée: 100°C, 55 минут, соотношение 5 желтков на 500 мл сливок, chalumeau и правило 90 секунд до подачи.', content: body('Крем-брюле ваниль', 'recipe-creme-brulee'), category: 'recipes', author: 'Rians, Atelier des Chefs', readTime: 5, image: '/images/articles/recipe-creme-brulee.webp', tags: ['крем-брюле', 'крем брюле', 'crème brûlée', 'brulee', 'ваниль bourbon', 'бань-мари', 'chalumeau', 'желтки'], date: '2026-05-05', sourceUrl: 'https://rians.com/fr/recettes/creme-brulee-la-recette-authentique-rians/', sourceLabel: 'Rians — Recette Authentique' },

  { id: 'recipe-clafoutis-cerises', title: 'Клафути с вишней: лимузенский рецепт с kirsch и косточками', excerpt: 'Аутентичный clafoutis aux cerises из Лимузена: почему косточки не вынимают, двухтемпературная выпечка 210→180°C и рецепт Ladurée с цедрой лимона.', content: body('Клафути вишня', 'recipe-clafoutis-cerises'), category: 'recipes', author: 'Académie du Goût (Alain Ducasse), Ladurée Sucré', readTime: 3, image: '/images/articles/recipe-clafoutis-cerises.webp', tags: ['клафути', 'вишня', 'Лимузен', 'kirsch', 'Ladurée'], date: '2026-05-05', sourceUrl: 'https://www.academiedugout.fr/recettes/clafoutis-aux-cerises_10375_2', sourceLabel: 'Académie du Goût — Alain Ducasse' },

  { id: 'recipe-souffle-chocolat', title: 'Шоколадное суфле: физика горба, меренга и правило 90 секунд', excerpt: 'Полный разбор soufflé au chocolat: смазка вертикально, трик chapeau de cuisinier, метод crème pâtissière для ресторанного суфле и почему не надо бояться открывать духовку.', content: body('Шоколадное суфле', 'recipe-souffle-chocolat'), category: 'recipes', author: 'Christophe Michalak, Plaza Athénée technique', readTime: 5, image: '/images/articles/recipe-souffle-chocolat.webp', tags: ['суфле', 'шоколад', 'меренга', 'Valrhona', 'Plaza Athénée'], date: '2026-05-05', sourceUrl: 'https://mypastryclass.com/blogs/articles/', sourceLabel: 'PastryClass' },

  { id: 'recipe-madeleines', title: 'Мадлен: beurre noisette, температурный шок и горб — техника Ritz Paris', excerpt: 'Пошаговый рецепт мадлен с культовым горбом: охлаждение теста ночь, духовка 210°C, форма холодная. История Пруста, техника Ritz Paris и полная диагностика плоских мадлен.', content: body('Мадлен', 'recipe-madeleines'), category: 'recipes', author: 'François Perret (Ritz Paris), Madame Figaro', readTime: 5, image: '/images/articles/recipe-madeleines.webp', tags: ['мадлен', 'beurre noisette', 'горб', 'Ritz Paris', 'Пруст'], date: '2026-05-05', sourceUrl: 'https://www.ritzparislecomptoir.com/en/francois-perret', sourceLabel: 'Ritz Paris — François Perret' },

  // ── Chiffres Gourmands ────────────────────────────────────────────────────
  {
    id: 'chiffres-marche-15mlrd',
    title: 'Французская boulangerie-pâtisserie в цифрах: что действительно показывает INSEE',
    excerpt: 'Сопоставимые данные INSEE по кодам 1071C и 1071D: предприятия, магазины, оборот и границы статистики без рекламных оценок.',
    content: body('Рынок французской кондитерской 15 млрд', 'chiffres-marche-15mlrd'),
    category: 'chiffres-gourmands',
    author: 'INSEE, Agreste',
    readTime: 5,
    image: '/images/articles/chiffres-marche-15mlrd.webp',
    tags: ['рынок', 'экономика', 'статистика', '15 млрд', 'tarte au citron', 'круассан'],
    date: '2026-05-05',
    sourceUrl: 'https://www.insee.fr/fr/statistiques/7929127',
    sourceLabel: 'INSEE — secteur 1071C, données 2021',
  },
  {
    id: 'chiffres-macarons-laduree-herme',
    title: 'Ladurée и Pierre Hermé: проверяемая экономика macaron без мифических оборотов',
    excerpt: 'Официальные цены, ассортимент, хранение, упаковка и логистика двух люксовых домов без выдуманных продаж и маржинальности.',
    content: body('Империи макаронов Ladurée Hermé', 'chiffres-macarons-laduree-herme'),
    category: 'chiffres-gourmands',
    author: 'Maison Ladurée, Maison Pierre Hermé Paris',
    readTime: 5,
    image: '/images/articles/chiffres-macarons-laduree-herme.webp',
    tags: ['макароны', 'Ladurée', 'Pierre Hermé', 'экономика', 'маржа', 'люкс'],
    date: '2026-05-05',
    sourceUrl: 'https://www.pierreherme.com/fr/macarons/coffrets-collection/coffret-de-12-macarons.html',
    sourceLabel: 'Pierre Hermé — coffret de 12 macarons',
  },
  {
    id: 'chiffres-education-mof',
    title: 'CAP, apprentissage и MOF: как устроено кондитерское образование во Франции',
    excerpt: 'Государственный référentiel CAP, 14 недель практики, официальная сетка оплаты apprenticeship и отдельный конкурсный статус MOF.',
    content: body('Образование кондитеров MOF', 'chiffres-education-mof'),
    category: 'chiffres-gourmands',
    author: 'Éduscol, Service-Public, Ministère du Travail, Société nationale des MOF',
    readTime: 5,
    image: '/images/articles/chiffres-education-mof.webp',
    tags: ['образование', 'MOF', 'Le Cordon Bleu', 'Ferrandi', 'CAP', 'apprentissage', 'карьера'],
    date: '2026-05-06',
    sourceUrl: 'https://referentiels-professionnels.eduscol.education.fr/cap_patis.html',
    sourceLabel: 'Éduscol — référentiel CAP Pâtissier',
  },
  {
    id: 'chiffres-luxury-desserts',
    title: 'Цены французской haute pâtisserie: проверяемый срез официальных витрин 2026',
    excerpt: 'Датированный срез Pierre Hermé и Ritz Paris Le Comptoir: формат, цена и условия хранения без фальшивого рейтинга и маржинальности.',
    content: body('Топ-15 дорогих десертов Франции', 'chiffres-luxury-desserts'),
    category: 'chiffres-gourmands',
    author: 'Maison Pierre Hermé Paris, Ritz Paris Le Comptoir',
    readTime: 5,
    image: '/images/articles/chiffres-luxury-desserts.webp',
    tags: ['люкс', "trompe-l'œil", 'Cédric Grolet', 'showpiece', 'palace', 'маржа', 'цены'],
    date: '2026-05-06',
    sourceUrl: 'https://www.pierreherme.com/fr/patisseries/ispahan-entremets.html',
    sourceLabel: 'Pierre Hermé — Ispahan',
  },
  {
    id: 'chiffres-anatomie-gateau',
    title: 'Анатомия французского entremets: функции слоёв, влага и температура',
    excerpt: 'Biscuit, insert, mousse, croustillant и покрытие как единая технологическая система без выдуманных «идеальных процентов».',
    content: body('Анатомия французского торта', 'chiffres-anatomie-gateau'),
    category: 'techniques',
    author: 'FERRANDI Paris, Cacao Barry, Valrhona',
    readTime: 5,
    image: '/images/articles/chiffres-anatomie-gateau.webp',
    tags: ['entremets', 'tarte', 'fraisier', 'архитектура', 'текстуры', 'технологии', 'влага'],
    date: '2026-05-06',
    sourceUrl: 'https://www.ferrandi-paris.com/fr/nos-ouvrages/patisserie/livre-recettes-et-techniques-patisserie',
    sourceLabel: 'FERRANDI Paris — Pâtisserie',
  },

  {
    id: 'recipe-macarons-herme',
    title: 'Рецепт макарон (Macarons) от Пьера Эрме: Итальянская меренга и секреты идеальной «юбочки»',
    excerpt: 'Полный технический гид по макарон от "Пикассо кондитерского искусства". Разбор макаронажа, безопасной подготовки белков и температурного режима.',
    content: body('Макароны Эрме', 'recipe-macarons-herme'),
    category: 'recipes',
    author: 'Pierre Hermé, Macaron',
    readTime: 3,
    image: '/images/articles/recipe-macarons-herme.webp',
    tags: ['макарон', 'Пьер Эрме', 'итальянская меренга', 'macaronage'],
    date: '2026-05-07',
    updatedAt: '2026-11-27',
    sourceLabel: 'PH10',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT14M', yield: '40 половинок',
      ingredients: ['300г миндальной муки', '300г сахарной пудры', '110г + 110г подготовленных яичных белков', '300г сахара', '75г воды']
    },
    faq: [
      { question: 'Почему у макарон нет юбочки?', answer: 'Юбочка не образуется, если вы не подсушили отсаженные макарон перед выпечкой (croutage), или если температура в духовке слишком низкая (ниже 150°C).' },
      { question: 'Почему макарон пустые внутри?', answer: 'Частая причина — перевзбитая меренга или слишком агрессивный макаронаж, который разрушил структуру белка.' }
    ]
  },
  {
    id: 'recipe-croissant-poilane',
    title: 'Французские круассаны в домашних условиях: Рецепт слоеного теста и техника ламинирования',
    excerpt: 'Анатомия идеального французского круассана. Какое сливочное масло выбрать, как делать détrempe и почему температура на кухне важнее рецепта.',
    content: body('Круассаны Пуалан', 'recipe-croissant-poilane'),
    category: 'recipes',
    author: 'Patisserie Russe · Thomas Marie, Maison Kayser',
    readTime: 3,
    image: '/images/articles/recipe-croissant-poilane.webp',
    tags: ['круассаны', 'слоеное тесто', 'ламинирование', 'завтрак'],
    date: '2026-05-08',
    updatedAt: '2026-12-09',
    recipeData: {
      prepTime: 'PT17H', cookTime: 'PT20M', yield: 'Около 14 круассанов',
      ingredients: ['500 г пшеничной муки T45 или T55, пригодной для сдобного теста', '140 г холодной воды', '140 г холодного молока', '50 г сахара', '10 г соли', '20 г свежих прессованных дрожжей', '50 г сливочного масла для détrempe', '250 г сливочного масла для ламинации', '1 яйцо для смазывания']
    }
  },
  {
    id: 'recipe-eclairs-adam',
    title: 'Эклеры с заварным кремом и кракелином — пошаговый рецепт',
    excerpt: 'Как отсадить ровные эклеры, испечь полые заготовки и заполнить их кремом. Учебный рецепт на 15 штук и два режима выпечки Кристофа Адама.',
    content: body('Эклеры с заварным кремом и кракелином — пошаговый рецепт', 'recipe-eclairs-adam'),
    category: 'recipes',
    author: 'Milovi School по материалам Кристофа Адама, Патриса Демерса и École Valrhona',
    readTime: 6,
    image: '/images/articles/recipe-eclairs-adam.webp',
    tags: ['эклеры', 'заварное тесто', 'кракелин', 'заварной крем', 'Christophe Adam', 'pâte à choux'],
    date: '2026-05-10',
    updatedAt: '2027-01-01',
    sourceUrl: 'https://www.academiedugout.fr/recettes/eclair-sandwich-vanille-pecan_11277_2',
    sourceLabel: 'Кристоф Адам · Éclair sandwich vanille pécan',
    recipeData: { prepTime: 'PT45M', cookTime: 'PT40M', yield: 'Около 15 эклеров', ingredients: ['Цельное ультрапастеризованное молоко для крема — 500 мл', 'Желтки — 90 г', 'Сахар для крема — 75 г', 'Кукурузный крахмал — 45,5 г', 'Мягкое сливочное масло для кракелина — 100 г', 'Коричневый сахар — 120 г', 'Пшеничная мука для кракелина — 120 г', 'Вода — 125 г', 'Молоко для теста — 125 г', 'Сливочное масло для теста — 110 г', 'Соль — 5 г', 'Сахар для теста — 5 г', 'Пшеничная мука T55 для теста — 150 г', 'Яйца без скорлупы — 220–250 г'], ingredientSections: [{ start: 0, title: 'Заварной крем' }, { start: 4, title: 'Кракелин' }, { start: 7, title: 'Заварное тесто' }] },
    faq: [{ question: 'Почему у эклера появилась трещина сбоку?', answer: 'Сравните густоту теста и толщину полоски в месте разрыва. Если заготовки рвутся с одной стороны противня, проверьте распределение жара. Кракелин не гарантирует ровную поверхность.' }, { question: 'Когда можно наполнять эклеры?', answer: 'Дождитесь, пока и оболочки, и крем полностью остынут. Заполните одну заготовку и разрежьте её вдоль, чтобы проверить распределение начинки.' }, { question: 'Как распределить крем по всей длине эклера?', answer: 'Сделайте три отверстия снизу, введите насадку и понемногу выдавливайте крем, плавно вытягивая наконечник. Если корпус начинает раздуваться, прекратите нажим.' }]
  },
  {
    id: 'recipe-opera-dalloyau',
    title: 'Торт Опера (L\'Opéra): Архитектура французской классики и кофейный масляный крем',
    excerpt: 'Пошаговая сборка главного парижского торта: миндальный бисквит Джоконда, масляный крем на pâte à bombe и правило "идеальных 3 сантиметров".',
    content: body('Опера Даллуайо', 'recipe-opera-dalloyau'),
    category: 'recipes',
    author: 'Dalloyau, Gaston Lenôtre',
    readTime: 3,
    image: '/images/articles/recipe-opera-dalloyau.webp',
    tags: ['торт опера', 'бисквит джоконда', 'масляный крем', 'кофе'],
    date: '2026-05-11',
    updatedAt: '2026-09-16',
    recipeData: {
      prepTime: 'PT2H', cookTime: 'PT15M', yield: '1 торт (10 порций)',
      ingredients: ['150г миндальной муки', '200г яиц', '350г сливочного масла', 'Кофейный экстракт', 'Темный шоколад 70%']
    }
  },
  {
    id: 'recipe-millefeuille-inverser',
    title: 'Классический Мильфей: Инвертированное слоеное тесто и секрет карамелизации слоев',
    excerpt: 'Философия хруста от Филиппа Контисини. Зачем выворачивать тесто наизнанку (маслом наружу), как печь коржи между двумя противнями и рецепт крема дипломат.',
    content: body('Мильфей Контисини', 'recipe-millefeuille-inverser'),
    category: 'recipes',
    author: 'Philippe Conticini, François Perret',
    readTime: 4,
    image: '/images/articles/recipe-millefeuille-inverser.webp',
    tags: ['мильфей', 'слоеное тесто', 'крем дипломат', 'инвертированное тесто'],
    date: '2026-05-12',
    recipeData: {
      prepTime: 'PT14H', cookTime: 'PT40M', yield: '6 порций',
      ingredients: ['375г сухого масла', '500г муки T55', '500г молока', 'Стручок ванили', '250г сливок 35%']
    }
  },

  {
    id: 'recipe-baba-rhum-alain-ducasse',
    title: 'Ром-баба по рецепту Алена Дюкасса: Идеальное бриошь-тесто и сироп',
    excerpt: 'Один из самых известных десертов в трехзвездочных ресторанах Дюкасса. Техника замеса теста саварен, идеальная температура сиропа и правильная подача с шантильи.',
    content: body('Баба Дюкасс', 'recipe-baba-rhum-alain-ducasse'),
    category: 'recipes',
    author: 'Alain Ducasse',
    readTime: 3,
    image: '/images/articles/recipe-baba-rhum-alain-ducasse.webp',
    tags: ['ром-баба', 'Ален Дюкасс', 'саварен', 'сироп', 'бриошь'],
    date: '2026-05-12',
    recipeData: {
      prepTime: 'PT1H30M', cookTime: 'PT25M', yield: '8 порций',
      ingredients: ['250г муки T45', '15г свежих дрожжей', '100г молока', '3 яйца (150г)', '80г сливочного масла', '750г воды (для сиропа)', '400г сахара', '150мл выдержанного рома (Dark Rum)']
    },
    faq: [
      { question: 'Почему баба получилась плотной и не впитывает сироп?', answer: 'Вы недостаточно вымесили тесто (не развили глютеновое окно) или пересушили его в духовке. Тесто должно быть очень эластичным и пористым, как губка.' },
      { question: 'Какой температуры должен быть сироп при пропитке?', answer: 'Золотое правило: горячая баба в холодный сироп ИЛИ холодная (подсушенная) баба в горячий сироп (60°C). Дюкасс предпочитает второй метод: он сушит выпечку день, а потом купает в горячем сиропе.' }
    ]
  },
  {
    id: 'recipe-tarte-citron-grolet',
    title: 'Тарт о Ситрон Седрика Гроле: Запеченный лимонный крем и цукаты',
    excerpt: 'Никакого обычного лимонного курда. Гроле запекает крем прямо в тарталетке, добавляет лимонное конфи и меренгу, обожженную без сахара.',
    content: body('Тарт Лимон Гроле', 'recipe-tarte-citron-grolet'),
    category: 'recipes',
    author: 'Cédric Grolet, Le Meurice',
    readTime: 3,
    image: '/images/articles/recipe-tarte-citron-grolet.webp',
    tags: ['тарт', 'лимон', 'Седрик Гроле', 'pâte sucrée'],
    date: '2026-05-12',
    recipeData: {
      prepTime: 'PT3H', cookTime: 'PT35M', yield: '1 тарт 18см',
      ingredients: ['150г сливочного масла', '90г сахарной пудры', '30г миндальной муки', '250г муки T55', '50г яиц (для песочного теста)', '150г лимонного сока', '150г сахара', '150г яиц (для крема)']
    },
    faq: [
      { question: 'Почему песочное тесто сползает по бортикам при выпечке?', answer: 'Тесто не отдохнуло. После укладки (fonçage) в кольцо, уберите его в морозилку минимум на 2 часа, а лучше на ночь. Пеките замороженным.' }
    ]
  },

  {
    id: 'recipe-charlotte-fraises',
    title: 'Шарлотт с клубникой: история, крем баваруаз и техника',
    excerpt: 'Шарлотт с клубникой (charlotte aux fraises): история десерта от Антонена Карема, классический баварский крем, бисквиты а-ля кюйер и разбор ошибок сборки.',
    content: body('Шарлотт с клубникой: история, крем бавар', 'recipe-charlotte-fraises'),
    category: 'recipes',
    author: 'Mercotte, Chef Simon, Meilleur du Chef, Wikipédia',
    readTime: 6,
    image: '/images/articles/recipe-charlotte-fraises.webp',
    tags: ['шарлотт', 'клубника', 'баваруаз', 'бисквит а-ля кюйер', 'французская выпечка', 'Антонен Карем'],
    date: '2026-07-01',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/charlotte-fraise.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT1H', cookTime: 'PT20M', yield: '1 шарлотт 18 см / 6-8 порций',
      ingredients: ['Бисквиты а-ля кюйер или будуары — 24 шт', 'Клубника — 500 г', 'Молоко цельное — 150 мл', 'Желтки — 4 шт', 'Сахар — 90 г', 'Стручок ванили — 1 шт', 'Желатин листовой — 3 листа (6 г)', 'Сливки 30-35% — 450 мл', 'Сироп для пропитки (вода плюс сахар) — 100 мл']
    },
    faq: [
      { question: 'Почему баварский крем в шарлотте не застывает?', answer: 'Чаще всего под видом баваруаз готовят обычную шантийи с клубничным коулисом без желатина — такая масса оседает, как только снимают форму. Нужен настоящий crème bavaroise: заварной крем с желатином (crème anglaise collée) плюс взбитые сливки, и выдержка 4-6 часов, лучше ночь.' },
      { question: 'Как пропитывать бисквиты, чтобы шарлотт не развалился?', answer: 'Окунайте каждый бисквит в лёгкий сироп буквально на 1-2 секунды с каждой стороны. Перемоченные бисквиты набирают влагу, оседают и рушат конструкцию при разрезе, поэтому сироп берут лёгкий (вода плюс сахар), а не кислый сок.' },
      { question: 'Чем бисквит а-ля кюйер отличается от будуара?', answer: 'Будуар суше и замешивается на цельном яйце, а в бисквите а-ля кюйер (biscuit à la cuillère) белки взбивают в меренгу отдельно, поэтому он воздушнее и мягче. По легенде именно будуар довёл до ума Антонен Карем.' }
    ]
  },

  {
    id: 'recipe-tarte-bourdaloue',
    title: 'Тарт Бурдалу: парижская классика с грушей и миндалём',
    excerpt: 'Тарт Бурдалу (tarte Bourdaloue): история десерта с улицы Бурдалу, рецепт песочного теста, миндального крема и груш в сиропе, отличие от франжипана и ошибки.',
    content: body('Тарт Бурдалу: парижская классика с груше', 'recipe-tarte-bourdaloue'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Académie du Goût, Wikipédia',
    readTime: 6,
    image: '/images/articles/recipe-tarte-bourdaloue.webp',
    tags: ['тарт бурдалу', 'груши', 'миндальный крем', 'песочное тесто', 'франжипан', 'французская выпечка'],
    date: '2026-07-04',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/tarte-poire-chocolat.html',
    sourceLabel: 'Meilleur du Chef — Tarte aux poires',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT30M', yield: '1 тарт 22 см / 8 порций',
      ingredients: ['Мука — 200 г', 'Сливочное масло — 100 г для теста плюс 70 г для крема', 'Сахарная пудра — 80 г', 'Яйцо — 40 г для теста плюс 70 г для крема', 'Миндальная мука — 70 г', 'Сахар — 70 г', 'Груши (половинки в сиропе) — 3-4 шт', 'Стручок ванили — 1 шт', 'Миндальные лепестки — 30 г', 'Абрикосовый нап. для глазировки', 'Ром (по желанию) — 1 ст. л.']
    },
    faq: [
      { question: 'Чем миндальный крем отличается от франжипана?', answer: 'Миндальный крем (crème d\'amandes) — это масло, миндальная мука, сахар, яйца и по желанию ром. Франжипан (frangipane) — тот же крем плюс заварной крем (crème pâtissière), обычно в пропорции две части к одной. Классический бурдалу делают на миндальном креме или на франжипане.' },
      { question: 'Почему миндальный крем вздувается и вытекает при выпечке?', answer: 'В крем вбили слишком много воздуха. Соединяйте масло, сахар, яйца и миндаль лопаткой или силиконовой маризой, а не венчиком, до однородности, но не взбивайте — иначе крем сильно поднимется и перельётся через борт.' },
      { question: 'Как избежать мокрого дна у тарта?', answer: 'Подсушите тесто вслепую (à blanc) около 12 минут, ставьте форму на разогретый противень, не перегружайте кремом, а половинки груш тщательно обсушите на бумажном полотенце перед укладкой.' }
    ]
  },

  {
    id: 'recipe-gateau-basque',
    title: 'Гато баск: настоящий баскский пирог с кремом и вишней',
    excerpt: 'Гато баск — пирог Страны Басков: песочное тесто и начинка из ванильного заварного крема или конфитюра из чёрной вишни Итксасу. История, рецептура и техника.',
    content: body('Гато баск: настоящий баскский пирог с кр', 'recipe-gateau-basque'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Wikipédia, France.fr',
    readTime: 6,
    image: '/images/articles/recipe-gateau-basque.webp',
    tags: ['гато баск', 'gâteau basque', 'страна басков', 'заварной крем', 'чёрная вишня итксасу', 'песочное тесто'],
    date: '2026-07-07',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/gateau-basque.html',
    sourceLabel: 'Meilleur du Chef — Gâteau basque',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT40M', yield: '1 пирог 22 см / 8 порций',
      ingredients: ['Мука Т55 — 300 г', 'Сахарный песок — 200 г', 'Мягкое сливочное масло — 120 г', 'Яйцо — 1 шт плюс 1 желток', 'Тан-пур-тан (миндаль/сахар) — 40 г', 'Разрыхлитель — 8 г', 'Молоко — 250 мл', 'Стручок ванили — 1 шт', 'Тёмный ром — 1 ст. л.', 'Конфитюр из чёрной вишни Итксасу — 200 г']
    },
    faq: [
      { question: 'В чём разница между гато баск с кремом и с вишней?', answer: 'Это две канонические версии одного пирога. С заварным кремом (crème pâtissière) — считается исторически более «домашним» вариантом; с конфитюром из чёрной вишни Итксасу — праздничным. Баски полушутя говорят, что настоящий гато баск — с кремом, а вишнёвый «для туристов».' },
      { question: 'Какая вишня нужна для начинки?', answer: 'Чёрная вишня Итксасу (cerise noire d\'Itxassou) — местный сорт из деревни Итксассу, из которого варят густой тёмный конфитюр. Классический сорт для варенья — beltxa, поспевающий в середине июня.' },
      { question: 'Почему тесто трудно раскатывать?', answer: 'Тесто гато баск жирное и мягкое из-за большого количества масла и сахара. Его обязательно охлаждают минимум 40 минут, а часто распределяют по форме руками, а не скалкой.' }
    ]
  },

  {
    id: 'recipe-kouglof',
    title: 'Кугельхопф: эльзасская бриошь-корона с изюмом и киршем',
    excerpt: 'Кугельхопф — праздничная бриошь Эльзаса в форме короны: дрожжевое тесто, изюм в кирше и миндаль. История, рецептура и техника выпечки в глиняной форме.',
    content: body('Кугельхопф: эльзасская бриошь-корона с и', 'recipe-kouglof'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Wikipédia, Visit Alsace',
    readTime: 6,
    image: '/images/articles/recipe-kouglof.webp',
    tags: ['кугельхопф', 'kouglof', 'эльзас', 'дрожжевое тесто', 'изюм в кирше', 'бриошь'],
    date: '2026-07-10',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/kouglof.html',
    sourceLabel: 'Meilleur du Chef — Kouglof',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT45M', yield: '1 кугельхопф на 8 порций',
      ingredients: ['Мука — 500 г', 'Мягкое сливочное масло — 180 г', 'Сахар — 75 г', 'Яйцо — 2 шт', 'Тёплое молоко — 250 мл', 'Свежие дрожжи — 20 г', 'Изюм — 100 г', 'Кирш — 3 ст. л.', 'Целый миндаль — 12–16 шт', 'Соль — щепотка', 'Сахарная пудра — для отделки']
    },
    faq: [
      { question: 'Кугельхопф бывает сладким или солёным?', answer: 'И тем и другим. Классический вариант — сладкий, с изюмом и миндалём, к завтраку. Существует и солёная версия (kougelhopf salé) с копчёной грудинкой и грецкими орехами — её подают к аперитиву.' },
      { question: 'Чем замачивают изюм?', answer: 'Традиционно эльзасцы вымачивают изюм в кирше — вишнёвом бренди региона. Допустима замена на ром. Изюм берут сорта султана, малага или коринка.' },
      { question: 'Обязательна ли глиняная форма из Зуфленхайма?', answer: 'Не обязательна, но желательна. Глазурованная керамика из Зуфленхайма равномерно держит тепло и даёт характерную корочку и рельеф короны. Подойдёт и медная, металлическая или эмалированная форма — главное, обильно её смазать.' }
    ]
  },

  {
    id: 'recipe-saint-honore',
    title: 'Торт Сент-Оноре: рецепт и история французской классики',
    excerpt: 'Гато Сент-Оноре: подробный рецепт с кремом шибуст, историей кондитера Шибуста с улицы Сент-Оноре, техникой карамели и разбором ошибок пошагово.',
    content: body('Торт Сент-Оноре: рецепт и история францу', 'recipe-saint-honore'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Mercotte, Wikipédia France',
    readTime: 6,
    image: '/images/articles/recipe-saint-honore.webp',
    tags: ['сент-оноре', 'крем шибуст', 'заварное тесто', 'слоёное тесто', 'французские десерты', 'карамель'],
    date: '2026-06-03',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/gateau-st-honore.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT2H', cookTime: 'PT1H10M', yield: '1 торт 20 см / 8 порций',
      ingredients: ['Мука для слоёного теста 250 г', 'Масло сливочное турное 200 г', 'Вода 125 г', 'Заварное тесто мука 75 г', 'Яйца 3 шт', 'Молоко цельное 250 мл', 'Ваниль 1 стручок', 'Желтки 4 шт', 'Сахар 35 г', 'Кукурузный крахмал 10 г', 'Желатин 5 г', 'Сахар для карамели 200 г']
    },
    faq: [
      { question: 'Чем крем шибуст отличается от крема Сент-Оноре?', answer: 'Это один и тот же крем: заварной крем с желатином, облегчённый горячей итальянской меренгой. Классически им наполняют именно торт Сент-Оноре.' },
      { question: 'Какое тесто для основы правильное — слоёное или песочное?', answer: 'Изначально Шибуст использовал pâte brisée (песочное), сегодня чаще берут pâte feuilletée (слоёное). Оба варианта считаются аутентичными.' },
      { question: 'Почему карамель на профитролях тает и липнет?', answer: 'Карамель боится влаги холодильника. Собирайте торт в день подачи, не переваривайте карамель до тёмного и подавайте в течение нескольких часов.' }
    ]
  },

  {
    id: 'recipe-croquembouche',
    title: 'Крокембуш: рецепт башни из профитролей и карамели',
    excerpt: 'Крокембуш — французская пьес-монте из заварных профитролей на карамели. Рецепт, история от Антонена Карема, нугатин, техника карамели и разбор ошибок.',
    content: body('Крокембуш: рецепт башни из профитролей и', 'recipe-croquembouche'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Wikipédia France, Académie du Goût',
    readTime: 6,
    image: '/images/articles/recipe-croquembouche.webp',
    tags: ['крокембуш', 'пьес-монте', 'заварное тесто', 'профитроли', 'карамель', 'нугатин'],
    date: '2026-06-08',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/piece-montee-choux.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT3H', cookTime: 'PT40M', yield: 'пирамида на 12-15 порций / около 100 профитролей',
      ingredients: ['Вода для теста 1 л', 'Соль 20 г', 'Масло сливочное 400 г', 'Мука 800 г', 'Яйца 16 шт', 'Молоко для крема 1 л', 'Сахар для карамели 500 г', 'Глюкозный сироп 200 г', 'Фондан для нугатин 300 г', 'Миндаль лепестками 150 г', 'Драже для декора 100 г']
    },
    faq: [
      { question: 'Что такое крокембуш и почему он так называется?', answer: 'Крокембуш (croque-en-bouche, \'хрустит во рту\') — французская пьес-монте: конус из заварных профитролей, скреплённых карамелью. Подают на свадьбах, крестинах и причастиях.' },
      { question: 'Можно ли собрать крокембуш заранее?', answer: 'Нет. Карамель боится влаги холодильника, поэтому пьес-монте собирают в день подачи. Карамель с глюкозой от 40% массы сахара держится максимум около 12 часов.' },
      { question: 'Зачем нужна нугатин в основании?', answer: 'Нугатин — карамель с миндалём — даёт прочный socle (основание) и устойчивость всей башне, а также служит декоративной подставкой для конуса.' }
    ]
  },

  {
    id: 'recipe-profiteroles',
    title: 'Профитроли с мороженым и тёплым шоколадным соусом',
    excerpt: 'Как испечь круглые шу, приготовить соус из шоколада и молока и подать шесть порций профитролей. Что сделать заранее и когда доставать мороженое.',
    content: body('Профитроли с мороженым и тёплым шоколадным соусом', 'recipe-profiteroles'),
    category: 'recipes',
    author: 'Milovi School по материалам Chef Philippe, École de Cuisine Alain Ducasse и Swissmilk',
    readTime: 5,
    image: '/images/articles/recipe-profiteroles.webp',
    tags: ['профитроли', 'заварное тесто', 'pâte à choux', 'мороженое', 'шоколадный соус', 'шу'],
    date: '2026-06-13',
    updatedAt: '2027-01-01',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/profiteroles-chocolat.html',
    sourceLabel: 'Chef Philippe · Profiteroles au chocolat',
    recipeData: { prepTime: 'PT45M', cookTime: 'PT35M', yield: 'Около 20 шу, 6 порций', ingredients: ['Вода — 125 г', 'Цельное молоко для теста — 125 г', 'Сливочное масло — 100 г', 'Пшеничная мука T55 — 165 г', 'Яйца без скорлупы — до 250 г', 'Соль — 1 щепотка', 'Ванильное мороженое — 500 г', 'Тёмный шоколад — 200 г', 'Молоко для соуса — 200 г'], ingredientSections: [{ start: 0, title: 'Заварное тесто' }, { start: 6, title: 'Начинка и соус' }] },
    faq: [{ question: 'Можно ли собрать профитроли заранее?', answer: 'Заранее испеките и остудите оболочки, приготовьте соус и порции мороженого. Собирайте перед самой подачей, иначе мороженое начнёт таять, а тесто впитает влагу.' }, { question: 'Обязательно ли наполнять профитроли мороженым?', answer: 'Нет. Например, в рецепте Swissmilk используются взбитые сливки с ванилью. Для них можно оставить оболочку целой и ввести начинку через отверстие.' }, { question: 'Как распределить двадцать шу на шесть порций?', answer: 'Положите по три штуки на каждую тарелку. Из двух оставшихся одну разрежьте для проверки пропекания, вторую используйте для пробной сборки.' }]
  },

  {
    id: 'recipe-mont-blanc',
    title: 'Мон-Блан: рецепт десерта из каштанов, меренги и шантийи',
    excerpt: 'Мон-Блан (Mont-Blanc marron): рецепт десерта Angelina из меренги, крема шантийи и вермишели crème de marrons. История, техника и частые ошибки.',
    content: body('Мон-Блан: рецепт десерта из каштанов, ме', 'recipe-mont-blanc'),
    category: 'recipes',
    author: 'Angelina Paris, Meilleur du Chef, Chef Simon, Wikipédia',
    readTime: 6,
    image: '/images/articles/recipe-mont-blanc.webp',
    tags: ['мон блан', 'Mont-Blanc', 'crème de marrons', 'каштановый десерт', 'меренга', 'Angelina'],
    date: '2026-06-18',
    sourceUrl: 'https://www.angelina-paris.fr/notre-savoir-faire',
    sourceLabel: 'Angelina Paris',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT1H30M', yield: '6 индивидуальных Мон-Блан',
      ingredients: ['Яичные белки 4 шт', 'Сахар-песок 240 г', 'Сливки 30-35% 250 г', 'Сахарная пудра 30 г', 'Ваниль 1 стручок', 'Crème de marrons 200 г', 'Pâte de marrons 150 г', 'Сливочное масло 40 г', 'Ром 1 ст.л.', 'Сахарная пудра для отделки']
    },
    faq: [
      { question: 'В чём разница между crème de marrons и purée de châtaignes?', answer: 'Crème de marrons сладкая, а purée de châtaignes — нет. По Википедии, чем больше сахара, тем темнее масса; без сахара это светло-бежевое несладкое пюре. Крем изобрёл Клеман Фожье в 1885 году.' },
      { question: 'Почему меренга у Мон-Блана размякает?', answer: 'Меренга гигроскопична и быстро вбирает влагу из крема шантийи. Собирайте десерт перед подачей и присыпайте влагостойкой сахарной пудрой.' },
      { question: 'Какой насадкой делают каштановую вермишель?', answer: 'Специальной насадкой-«вермишель» с несколькими отверстиями диаметром 3–4 мм. Каштановую массу перед этим доводят до полной однородности, чтобы нити не рвались.' }
    ]
  },

  {
    id: 'recipe-ile-flottante',
    title: 'Île flottante: плавающий остров, англез, безе и карамель',
    excerpt: 'Île flottante — французский плавающий остров: взбитые белки на ванильном крем-англез с карамелью и миндалём. Отличие от œufs à la neige, техника варки крема 82-85°C и разбор ошибок.',
    content: body('Île flottante: плавающий остров, англез,', 'recipe-ile-flottante'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Académie du Goût, Néorestauration',
    readTime: 7,
    image: '/images/articles/recipe-ile-flottante.webp',
    tags: ['île flottante', 'плавающий остров', 'œufs à la neige', 'крем англез', 'французские десерты', 'карамель'],
    date: '2026-06-23',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/ile-flottante-eclats-pistaches.html',
    sourceLabel: 'Meilleur du Chef — Île flottante',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT15M', yield: '4 порции',
      ingredients: ['Молоко цельное 500 мл', 'Стручок ванили 1 шт', 'Яичные желтки 6 шт', 'Сахар для англеза 75 г', 'Яичные белки 6 шт', 'Сахар для белков 50 г', 'Щепотка соли', 'Сахар для карамели 80 г', 'Вода 30 мл', 'Миндальные лепестки 30 г']
    },
    faq: [
      { question: 'Чем île flottante отличается от œufs à la neige?', answer: 'Разница только в способе приготовления взбитых белков: для œufs à la neige их формуют ложкой и отваривают (pochage) в едва кипящем молоке, а для île flottante выкладывают в форму и запекают в духовке на водяной бане. Крем-англез и карамель у обоих одинаковы.' },
      { question: 'При какой температуре готовить крем-англез?', answer: 'Крем-англез варят на медленном огне до 82-85°C. Точка свёртывания желтка — 85°C, но с огня снимают на 82-83°C, так как крем доходит по инерции. Выше 86°C белок сворачивается и крем идёт крупкой.' },
      { question: 'Что делать, если крем-англез свернулся?', answer: 'Пробейте его погружным блендером 20-30 секунд — лопасти разобьют комочки и заново эмульгируют крем, затем процедите через мелкое сито (chinois). Приём спасает при небольшом перегреве.' }
    ]
  },

  {
    id: 'recipe-dacquoise',
    title: 'Дакуаз (Dacquoise): миндальный бисквит-основа для антреме',
    excerpt: 'Дакуаз (dacquoise) — французский миндально-ореховый бисквит-безе на основе tant pour tant. История из города Дакс, техника взбивания, отсадки и выпечки при 170°C, разбор ошибок.',
    content: body('Дакуаз (Dacquoise): миндальный бисквит-о', 'recipe-dacquoise'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Académie du Goût, Mercotte',
    readTime: 7,
    image: '/images/articles/recipe-dacquoise.webp',
    tags: ['дакуаз', 'dacquoise', 'бисквит дакуаз', 'tant pour tant', 'антреме', 'французские десерты'],
    date: '2026-06-28',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/dacquoise-pistache.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT25M', cookTime: 'PT16M', yield: '2 диска 20 см',
      ingredients: ['Яичные белки 3 шт (100 г)', 'Миндальная мука 100 г', 'Сахарная пудра 80 г', 'Сахар-песок 30 г', 'Мука 20 г', 'Щепотка соли', 'Сахарная пудра для обсыпки 20 г', 'Фундучная мука (вариант) 60 г']
    },
    faq: [
      { question: 'Что такое tant pour tant в дакуазе?', answer: 'Tant pour tant — «столько на столько», равные по весу части ореховой (миндальной или фундучной) муки и сахарной пудры. Их смешивают, просеивают вместе и вмешивают во французское безе. Это база текстуры и вкуса дакуаза.' },
      { question: 'Чем дакуаз отличается от бисквита сюксе (succès)?', answer: 'Оба — меренговые бисквиты с ореховой пудрой. Дакуаз классически делают на фундуке и часто с щепоткой муки: он пышнее, с трескучей корочкой и мягкой серединкой, но менее хрустящий. Сюксе делают на миндале, он более хрустящий; прогрес (progrès) — версия пополам миндаль и фундук.' },
      { question: 'При какой температуре и сколько выпекать дакуаз?', answer: 'Диски пекут в духовке с конвекцией при 170°C около 14-16 минут до золотистой корочки, оставляя середину мягкой. Пласт в рамке можно печь при 190°C 10-12 минут. Приоткрытая дверца выпускает пар и не даёт бисквиту опасть.' }
    ]
  },

  {
    id: 'recipe-flan-parisien',
    title: 'Флан патисье: нежный парижский заварной тарт из булочной',
    excerpt: 'Флан патисье, он же флан паризьен: история от средневекового flaon, точная рецептура на молоке и майзене, выпечка в два жара и разбор частых ошибок.',
    content: body('Флан патисье: нежный парижский заварной ', 'recipe-flan-parisien'),
    category: 'recipes',
    author: 'Meilleur du Chef, Académie du Goût, Chef Simon, Wikipédia',
    readTime: 6,
    image: '/images/articles/recipe-flan-parisien.webp',
    tags: ['флан', 'флан патисье', 'флан паризьен', 'французская выпечка', 'заварной крем', 'парижский тарт'],
    date: '2026-06-05',
    sourceUrl: 'https://www.meilleurduchef.com/en/recipe/parisian-flan.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT50M', yield: '1 тарт 26 см / 8 порций',
      ingredients: ['молоко цельное 650 мл', 'сахар 160 г', 'яйца средние 3 шт', 'кукурузный крахмал (майзена) 55 г', 'стручок ванили 1 шт', 'мука для теста 250 г', 'сливочное масло 125 г', 'яйцо для теста 1 шт', 'соль щепотка']
    },
    faq: [
      { question: 'Какое тесто выбрать — бризе или слоёное?', answer: 'В булочных парижский флан чаще пекут на pâte brisée: песочная основа держит влажную начинку и меньше размокает. Feuilletée даёт более хрусткий, но капризный вариант, который легче пропитать.' },
      { question: 'Что даёт кремовость — крахмал или сливки?', answer: 'Классика — кукурузный крахмал (майзена). Alain Ducasse берёт poudre à crème, а Cyril Lignac добавляет сливки и лишние желтки ради более нежной, тающей текстуры.' },
      { question: 'Сколько времени остужать флан?', answer: 'Минимум 2 часа при комнатной температуре, затем в холодильник, в идеале на ночь. Так начинка окончательно стабилизируется и режется чистым ломтем.' }
    ]
  },

  {
    id: 'recipe-palmiers',
    title: 'Пальмье из слоёного теста — сахарные ушки из двух ингредиентов',
    excerpt: 'Как сложить слоёное тесто для пальмье, охладить и нарезать одинаковые ушки. Пропорции на 20 штук, температура выпечки и варианты с переворотом и без него.',
    content: body('Пальмье из слоёного теста — сахарные ушки из двух ингредиентов', 'recipe-palmiers'),
    category: 'recipes',
    author: 'Patisserie Russe — учебная редакция',
    readTime: 4,
    image: '/images/articles/recipe-palmiers.webp',
    tags: ['пальмье', 'слоёное тесто', 'сахарные ушки', 'palmiers', 'Prussiens'],
    date: '2026-06-10', updatedAt: '2027-01-01',
    sourceUrl: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/SM2020_DIVE_51/prussiens/',
    sourceLabel: 'Swissmilk · Prussiens',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT15M', yield: 'Около 20 штук',
      ingredients: ['Слоёное бездрожжевое тесто на сливочном масле — 320 г', 'Сахарный песок — 50 г']
    },
    faq: [
      { question: 'Сколько сахара нужно для пальмье?', answer: 'На 320 г готового слоёного теста возьмите 50 г сахарного песка. Часть пойдёт внутрь первого сгиба, остаток распределите с обеих сторон при раскатке.' },
      { question: 'Как получить два одинаковых завитка?', answer: 'Наметьте середину длинной стороны, загибайте оба коротких края на одинаковую ширину и сравните рисунок на торце перед охлаждением.' },
      { question: 'Нужно ли переворачивать пальмье?', answer: 'В этой версии печенье выпекается на одной стороне 12–15 минут. У King Arthur Baking другая схема с переворотом и дополнительным временем для второй стороны.' }
    ]
  },

  {
    id: 'recipe-brioche',
    title: 'Бриошь: французская масляная сдоба, рецепт и техника',
    excerpt: 'Бриошь — французское сдобное тесто на сливочном масле и яйцах. История, рецептура, замес до тонкой клейковины, формовка à tête и Nanterre, ошибки.',
    content: body('Бриошь: французская масляная сдоба, реце', 'recipe-brioche'),
    category: 'recipes',
    author: 'Mercotte, Meilleur du Chef, Chef Simon',
    readTime: 6,
    image: '/images/articles/recipe-brioche.webp',
    tags: ['бриошь', 'brioche', 'дрожжевое тесто', 'французская выпечка', 'виеннуазери', 'brioche à tête'],
    date: '2026-06-15',
    sourceUrl: 'https://www.mercotte.fr/quelques-conseils-utiles-pour-les-pates-levees-surtout-les-brioches/',
    sourceLabel: 'Mercotte',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT30M', yield: '1 большая бриошь (8-10 порций)',
      ingredients: ['Мука T45 500 г', 'Яйца 300 г (6 шт)', 'Сливочное масло 200 г', 'Молоко 50 г', 'Сахар 50 г', 'Дрожжи свежие 25 г', 'Соль 10 г', 'Яйцо для смазки 1 шт']
    },
    faq: [
      { question: 'Правда ли, что Мария-Антуанетта сказала «Пусть едят бриошь»?', answer: 'Скорее легенда. Фразу «Qu\'ils mangent de la brioche» записал Руссо в «Исповеди» (закончена около 1769, издана 1782) о безымянной «великой принцессе»; Мария-Антуанетта тогда ещё не жила во Франции. Историки считают приписывание ошибочным.' },
      { question: 'Когда добавлять масло в тесто для бриоши?', answer: 'Только после того как тесто вымесилось и начало отходить от стенок дежи. Масло вводят мягким (pommade) в 1-2 приёма и долго вымешивают. Раннее масло мешает развитию клейковины и брожению.' },
      { question: 'Почему бриошь получается плотной, а масло вытекает?', answer: 'Чаще всего тесто перегрелось: при температуре выше 24-25°C масло «выпотевает». Плотный мякиш даёт слабая расстойка или короткий замес. Держите тесто и масло прохладными, вымешивайте до теста «в окно».' }
    ]
  },

  {
    id: 'recipe-tarte-aux-pommes',
    title: 'Тарт с яблоками: французская классика с компоте и веером',
    excerpt: 'Классический французский тарт с яблоками: песочное тесто, слой компоте, яблоки веером и абрикосовый наппаж. Пошаговый рецепт, выбор сортов и типичные ошибки.',
    content: body('Тарт с яблоками: французская классика с ', 'recipe-tarte-aux-pommes'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Académie du Goût, 750g',
    readTime: 6,
    image: '/images/articles/recipe-tarte-aux-pommes.webp',
    tags: ['тарт с яблоками', 'tarte aux pommes', 'французская выпечка', 'песочное тесто', 'компоте', 'десерт с яблоками'],
    date: '2026-06-20',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/tarte-fine-aux-pommes--13',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT45M', yield: '1 тарт 26 см (8 порций)',
      ingredients: ['Пшеничная мука T55 — 250 г', 'Сливочное масло в тесто — 125 г', 'Желток — 1 шт', 'Сахарная пудра — 12 г', 'Холодная вода — 50 мл', 'Яблоки (рен, голден) — 900 г', 'Сахар (компоте и посыпка) — 60 г', 'Стручок ванили — 1 шт', 'Абрикосовый конфитюр для наппажа — 3 ст. л.', 'Масло для карамелизации — 20 г', 'Соль — 1 щепотка']
    },
    faq: [
      { question: 'Какие яблоки лучше для тарта с яблоками?', answer: 'Ароматные сорта, которые держат форму при выпечке: рен де ренет (reine des reinettes), бель де боскоп, гренни смит. Голден универсальна и доступна круглый год. Идеально сочетать сладкий сорт с более кислым.' },
      { question: 'Зачем под яблоками нужен слой компоте?', answer: 'Компоте защищает тесто от сока свежих яблок, помогая дну остаться хрустящим, и добавляет вкус и влажность. Наносят ровным слоем 3–5 мм по наколотому дну.' },
      { question: 'Чем tarte aux pommes отличается от тарта Татен?', answer: 'Классический тарт печётся тестом вниз, яблоки уложены веером сверху. Тарт Татен — перевёрнутый: карамелизованные яблоки внизу, тесто сверху, после выпечки тарт переворачивают.' }
    ]
  },

  {
    id: 'recipe-sables-diamant',
    title: 'Сабле диаман: французское печенье с хрустящим сахарным краем',
    excerpt: 'Сабле диаман (sablés diamant) — французское песочное печенье с блестящим сахарным краем. Рецепт в духе Фельдера и Эрме: крем-масло, ваниль, обвалка, выпечка.',
    content: body('Сабле диаман: французское печенье с хрус', 'recipe-sables-diamant'),
    category: 'recipes',
    author: 'Christophe Felder, Pierre Hermé, Mercotte, Chef Simon',
    readTime: 6,
    image: '/images/articles/recipe-sables-diamant.webp',
    tags: ['сабле диаман', 'sablés diamant', 'песочное печенье', 'французская выпечка', 'печенье с сахаром', 'ваниль'],
    date: '2026-06-25',
    sourceUrl: 'https://www.mercotte.fr/2021/09/19/sables-diamant-a-la-noisette-et-aux-eclats-de-noisettes-caramelises/',
    sourceLabel: 'Christophe Felder',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT15M', yield: 'около 30 печений (2 колбаски)',
      ingredients: ['Сливочное масло мягкое — 150 г', 'Сахарная пудра — 60 г', 'Желток — 1 шт', 'Стручок ванили — 1 шт', 'Пшеничная мука T55 — 220 г', 'Соль (fleur de sel) — 1 щепотка', 'Кристаллический сахар для обвалки — 50 г', 'Белок для смазки — 1 шт']
    },
    faq: [
      { question: 'Почему печенье называется диаман (diamant)?', answer: 'Из-за обвалки колбаски теста в кристаллическом сахаре: после выпечки крупные кристаллы по краю блестят и хрустят, напоминая грани бриллианта.' },
      { question: 'Почему сабле расплываются при выпечке?', answer: 'Чаще всего масло было слишком мягким или тесто не отдохнуло на холоде. Виноваты также недогретая духовка и избыток сахара. Охлаждайте тесто минимум 1 час и пеките при 170 °C.' },
      { question: 'Какой сахар нужен для края — пудра или кристаллический?', answer: 'Для обвалки берут именно кристаллический сахар (sucre cristal): его крупные грани дают хруст и блеск. Сахарная пудра идёт только в тесто, в крем-масло.' }
    ]
  },

  {
    id: 'recipe-merveilleux',
    title: 'Мервейё (Merveilleux): меренга, крем и шоколадная стружка',
    excerpt: 'Мервейё (merveilleux) — десерт Севера Франции и Бельгии: две коржа французской меренги, взбитый шоколадный крем и стружка шоколада. История Фредерика Вокампа, рецептура и техника.',
    content: body('Мервейё (Merveilleux): меренга, крем и ш', 'recipe-merveilleux'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Wikipédia, Académie du Goût',
    readTime: 7,
    image: '/images/articles/recipe-merveilleux.webp',
    tags: ['мервейё', 'merveilleux', 'французская меренга', 'взбитые сливки', 'шоколадная стружка', 'aux merveilleux de fred'],
    date: '2026-06-30', updatedAt: '2026-09-16',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/merveilleux',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT90M', yield: '8 пирожных',
      ingredients: ['Яичные белки 4 шт (120 г)', 'Сахар-песок 200 г', 'Сахарная пудра 50 г', 'Сливки 30-35% (crème fleurette) 400 мл', 'Маскарпоне (по желанию) 200 г', 'Тёмный шоколад для крема 150 г', 'Сахарная пудра для крема 30 г', 'Тёмный шоколад для стружки 200 г', 'Стручок ванили 1 шт', 'Щепотка соли']
    },
    faq: [
      { question: 'Из чего состоит классический мервейё?', answer: 'Мервейё — это две коржа сухой французской меренги, склеенные и полностью обмазанные взбитым кремом (часто шоколадным крем-шантийи), а затем обвалянные в стружке тёмного шоколада. В бельгийской версии крем — простые взбитые сливки, а сверху кладут коктейльную вишню.' },
      { question: 'Кто придумал мервейё?', answer: 'Сам десерт родился, по легенде в XIX веке, во Фландрии между Севером Франции и Бельгией. Всемирную известность ему принёс кондитер Фредерик Вокамп: в 1985 году он взял дело в Азбруке, а в 1997-м открыл первую лавку Aux Merveilleux de Fred в Старом Лилле, заменив масляный крем на лёгкий шантийи.' },
      { question: 'Почему меренга для мервейё получается мягкой и липкой?', answer: 'Меренгу не высушили до конца или собрали пирожные заранее. Коржи сушат при 90°C около 1ч30 до полной сухости, хранят в сухом месте и собирают мервейё как можно ближе к подаче, потому что крем быстро увлажняет меренгу.' }
    ]
  },

  {
    id: 'recipe-quatre-quarts',
    title: 'Катр-кар бретонский: кекс из четырёх равных частей',
    excerpt: 'Катр-кар (quatre-quarts) — бретонский кекс из равных долей масла, сахара, яиц и муки. Правило веса яиц, солёное масло Бретани, техника кремажа и разбор ошибок.',
    content: body('Катр-кар бретонский: кекс из четырёх рав', 'recipe-quatre-quarts'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Académie du Goût, Recettes Bretonnes',
    readTime: 6,
    image: '/images/articles/recipe-quatre-quarts.webp',
    tags: ['катр-кар', 'quatre-quarts', 'бретонский кекс', 'солёное масло', 'вес яиц', 'французская выпечка'],
    date: '2026-07-02',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/quatre-quarts.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT20M', cookTime: 'PT45M', yield: '1 кекс / 8 порций',
      ingredients: ['Яйца 3 шт (около 175 г без скорлупы)', 'Сахар 175 г', 'Мука 175 г', 'Сливочное масло (в Бретани солёное) 175 г', 'Разрыхлитель (по желанию) 6 г', 'Ванильный сахар 1 пакетик', 'Ром тёмный (по желанию) 1 ст. л.', 'Щепотка соли']
    },
    faq: [
      { question: 'Что означает название «катр-кар»?', answer: 'Quatre-quarts значит «четыре четверти»: кекс состоит из равных по весу долей четырёх продуктов — сливочного масла, сахара, яиц и муки, каждый по четверти от общей массы. Отсюда и легендарная простота рецепта.' },
      { question: 'Что такое правило «веса яиц»?', answer: 'Сначала взвешивают яйца (по бретонской традиции без скорлупы), а затем берут ровно столько же по весу сахара, муки и масла. Например, три яйца дают около 175 г — значит, всех остальных ингредиентов тоже по 175 г.' },
      { question: 'Почему катр-кар получается плотным и сухим?', answer: 'Плотность — от недостаточного взбивания: в тесто не вбили воздух, либо муку вмешали грубо и осадили пузырьки. Сухость — от слишком горячей духовки или передержки. Пеките при 160-170°C и не уменьшайте сахар: он удерживает влагу.' }
    ]
  },

  {
    id: 'recipe-gougeres',
    title: 'Гужеры (Gougères): бургундское заварное тесто с сыром',
    excerpt: 'Гужеры (gougères) — классика Бургундии: солёное заварное тесто пат-а-шу с сыром комте или грюйер. Рецепт, точные пропорции, техника дессеша и разбор ошибок.',
    content: body('Гужеры (Gougères): бургундское заварное ', 'recipe-gougeres'),
    category: 'french-cuisine',
    author: 'Chef Simon, Meilleur du Chef, Academie du Gout, France.fr',
    readTime: 6,
    image: '/images/articles/recipe-gougeres.webp',
    tags: ['гужеры', 'gougères', 'пат-а-шу', 'бургундская кухня', 'закуска к вину', 'заварное тесто'],
    date: '2026-07-05',
    sourceUrl: 'https://chefsimon.com/recettes/tag/goug%C3%A8res',
    sourceLabel: 'Chef Simon — Gougères',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT25M', yield: '25-30 гужер (или 1 корона)',
      ingredients: ['Вода 250 мл', 'Сливочное масло 90 г', 'Мука 150 г', 'Яйца 4 шт', 'Комте или грюйер тёртый 150 г', 'Соль 1 щепотка', 'Мускатный орех щепотка', 'Яичный желток для смазки 1 шт']
    },
    faq: [
      { question: 'Какой сыр брать для гужер?', answer: 'Сыр варёно-прессованного типа (a pate pressee cuite): комте, грюйер, эмменталь или бофор. Со времён XIX века эталоном считают комте и грюйер — они плавятся, не расслаиваясь, и держат вкус.' },
      { question: 'Почему гужеры опадают после выпечки?', answer: 'Чаще всего тесто было недосушено (слишком влажная panade) или духовку открыли раньше времени. Хорошо подсушивайте тесто на огне, не открывайте духовку первые 15 минут, а последние 3 минуты досушивайте с приоткрытой дверцей.' },
      { question: 'Гужеры едят тёплыми или холодными?', answer: 'И так, и так. В бургундских погребах на дегустациях вина их подают холодными или комнатной температуры, а как аперитивную закуску прямо из духовки ценят за хруст.' }
    ]
  },

  {
    id: 'recipe-tarte-tropezienne',
    title: 'Тарт тропезьен: бриошь Сен-Тропе с кремом мусселин',
    excerpt: 'Тарт тропезьен: история от Александра Мика и Брижит Бардо, рецепт мягкой бриоши с сахаром в зёрнах, крем мусселин, сборка и разбор частых ошибок.',
    content: body('Тарт тропезьен: бриошь Сен-Тропе с кремо', 'recipe-tarte-tropezienne'),
    category: 'recipes',
    author: 'Meilleur du Chef, Encore un Gâteau, La Tarte Tropézienne, Wikipédia',
    readTime: 6,
    image: '/images/articles/recipe-tarte-tropezienne.webp',
    tags: ['тропезьен', 'тарт тропезьен', 'бриошь', 'крем мусселин', 'Сен-Тропе', 'французская выпечка'],
    date: '2026-07-08',
    sourceUrl: 'https://www.latartetropezienne.fr/fr/content/10-notre-histoire',
    sourceLabel: 'La Tarte Tropézienne — histoire officielle',
    recipeData: {
      prepTime: 'PT2H', cookTime: 'PT30M', yield: '1 тарт 22 см / 8 порций',
      ingredients: ['мука T45 250 г', 'свежие дрожжи 10 г', 'молоко 100 мл', 'яйцо 1 шт', 'сахар 30 г', 'соль 5 г', 'сливочное масло 90 г (тесто)', 'крупный жемчужный сахар для верха', 'молоко 400 мл (крем)', 'сахар 200 г и крахмал 60 г (крем)', 'яйца 2 шт плюс желток', 'сливочное масло 200 г и флёрдоранж 2 ст.л.']
    },
    faq: [
      { question: 'Кто придумал тарт тропезьен?', answer: 'Кондитер польского происхождения Александр Мика в Сен-Тропе в середине 1950-х. По легенде, имя десерту предложила Брижит Бардо на съёмках фильма «И Бог создал женщину». Марка зарегистрирована в 1973 году.' },
      { question: 'Какой крем настоящий — мусселин или дипломат?', answer: 'У Мика это смесь заварного крема и крема на масле. Сегодня чаще берут crème mousseline (pâtissière плюс масло) или более лёгкий crème diplomate (pâtissière плюс взбитые сливки).' },
      { question: 'Почему бриошь плохо поднимается?', answer: 'Обычно молоко было слишком горячим и убило дрожжи либо в тесте оказалось много муки. Дайте медленную расстойку в тепле до 30°C с мисочкой воды для влажности.' }
    ]
  },

  {
    id: 'recipe-tuiles-amandes',
    title: 'Тюиль (Tuiles aux amandes): тонкое миндальное печенье',
    excerpt: 'Тюиль (tuiles aux amandes) — тонкое хрустящее миндальное печенье, изогнутое как черепица. Классический рецепт, точные пропорции, техника формовки и разбор ошибок.',
    content: body('Тюиль (Tuiles aux amandes): тонкое минда', 'recipe-tuiles-amandes'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, 750g, Academie du Gout',
    readTime: 5,
    image: '/images/articles/recipe-tuiles-amandes.webp',
    tags: ['тюиль', 'tuiles aux amandes', 'миндальное печенье', 'петифур', 'французская выпечка', 'миндальные лепестки'],
    date: '2026-07-09',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/tuiles-aux-amandes--8',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT20M', cookTime: 'PT10M', yield: 'около 30 тюилей',
      ingredients: ['Яичные белки 2 шт', 'Сахарная пудра 100 г', 'Мука 50 г', 'Сливочное масло 35 г', 'Миндальные лепестки 80 г', 'Соль 1 щепотка', 'Ванильный экстракт несколько капель']
    },
    faq: [
      { question: 'Почему печенье называется тюиль?', answer: 'От французского tuile — кровельная черепица. Остывая, горячую пластинку укладывают на округлую форму, и она застывает дугой, напоминая глиняную черепицу с крыш южной Франции.' },
      { question: 'Обязательно ли охлаждать тесто перед выпечкой?', answer: 'Необязательно — например, Chef Simon выпекает сразу. Но отдых теста в холоде даёт более ровную толщину: растопленное масло застывает, и тюили выходят тоньше и однороднее.' },
      { question: 'Как сохранить хруст тюилей?', answer: 'Держите их в герметичной коробке в сухом и не слишком тёплом месте. Тюили впитывают влагу из воздуха и размягчаются; если это случилось, верните хруст, подсушив их пару минут в духовке.' }
    ]
  },

  {
    id: 'recipe-crepes-suzette',
    title: 'Крепы сюзетт: апельсиновый соус, бёр сюзетт и фламбе',
    excerpt: 'Крепы сюзетт: история из Монте-Карло, спор Шарпантье и Эскофье, классический бёр сюзетт на апельсине и ликёре, техника фламбе у стола и разбор частых ошибок.',
    content: body('Крепы сюзетт: апельсиновый соус, бёр сюз', 'recipe-crepes-suzette'),
    category: 'recipes',
    author: 'Auguste Escoffier, Chef Simon, Meilleur du Chef, Philippe Etchebest',
    readTime: 8,
    image: '/images/articles/recipe-crepes-suzette.webp',
    tags: ['крепы сюзетт', 'crêpes suzette', 'французские блинчики', 'бёр сюзетт', 'фламбе', 'апельсиновый соус'],
    date: '2026-06-02',
    sourceUrl: 'https://www.assiettesgourmandes.fr/2013/01/desserts/crepes-suzette-la-vraie-recette-dauguste-escoffier/',
    sourceLabel: 'Auguste Escoffier',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT20M', yield: '12-16 блинчиков / 4 порции',
      ingredients: ['мука 250 г', 'яйца 3 шт', 'молоко 500 мл', 'сахар для теста 40 г', 'апельсины 2-3 шт', 'сахар для соуса 80 г', 'сливочное масло 80 г', 'цедра апельсина 1 шт', 'Grand Marnier или куантро 10 cl', 'щепотка соли']
    },
    faq: [
      { question: 'Чем фламбировать крепы сюзетт?', answer: 'Апельсиновым ликёром крепостью около 40°: Grand Marnier или Cointreau, исторически curaçao. Наливайте порцию в металлический половник, а не из бутылки, слегка подогрейте и поджигайте сбоку от сковороды.' },
      { question: 'Обязательно ли фламбировать?', answer: 'Нет. В оригинале Эскофье (Guide culinaire, 1903) крепы сюзетт не фламбировали: блинчик пропитывали бёр сюзетт и прогревали. Огонь у стола добавили позже ради зрелища и аромата.' },
      { question: 'Почему апельсиновый соус горчит?', answer: 'Из-за перегрева. Работайте на умеренном огне, не давайте маслу подрумяниться и не пережигайте карамель, иначе цитрусовые ноты уходят и появляется горечь.' }
    ]
  },

  {
    id: 'recipe-financiers',
    title: 'Финансье: миндальные пирожные-слитки на бёр нуазет',
    excerpt: 'Финансье — французские миндальные пирожные в форме слитка. Разбираем бёр нуазет, точные пропорции, невзбитые белки, температуру выпечки и типичные ошибки.',
    content: body('Финансье: миндальные пирожные-слитки на ', 'recipe-financiers'),
    category: 'recipes',
    author: 'Chef Simon, Mercotte, Alain Ducasse, Meilleur du Chef',
    readTime: 8,
    image: '/images/articles/recipe-financiers.webp',
    tags: ['финансье', 'бёр нуазет', 'миндальная мука', 'французская выпечка', 'visitandines', 'пирожные к чаю'],
    date: '2026-06-07',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/financiers--14',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT25M', cookTime: 'PT15M', yield: '12-16 финансье',
      ingredients: ['Сливочное масло для бёр нуазет 150 г', 'Сахарная пудра 150 г', 'Миндальная мука 100 г', 'Мука пшеничная 60 г', 'Яичные белки 4 шт (~140 г)', 'Мёд 15 г', 'Ваниль 1/2 стручка', 'Соль щепотка']
    },
    faq: [
      { question: 'Что такое финансье и почему у них форма слитка?', answer: 'Это маленькие миндальные пирожные на бёр нуазет и невзбитых белках. По распространённой версии форму слитка (lingot d\'or) им придал парижский кондитер Лан около 1890 года — в квартале биржи, для клиентов-финансистов.' },
      { question: 'Обязательно ли готовить бёр нуазет?', answer: 'Да, это ключ вкуса. Масло топят до орехового аромата и янтарного цвета: карамелизация молочных белков даёт те самые ноты жареного фундука, ради которых финансье и ценят.' },
      { question: 'Почему финансье получаются сухими и плоскими?', answer: 'Чаще всего из-за перепёка (лишние 2 минуты сушат мякиш) и вымешивания венчиком, который вбивает пузыри. Белки вводят невзбитыми лопаткой, а тесту дают отдохнуть в холоде.' }
    ]
  },

  {
    id: 'recipe-buche-noel',
    title: 'Бюш де ноэль: рецепт рулета и современного энтрме',
    excerpt: 'Бюш де ноэль: рецепт классического рулета на бисквите с кремом и современного энтрме с муссом и глазурью. Техника рулета без трещин, декор и разбор ошибок.',
    content: body('Бюш де ноэль: рецепт рулета и современно', 'recipe-buche-noel'),
    category: 'recipes',
    author: 'Mercotte, Meilleur du Chef, Chef Simon, Valrhona',
    readTime: 7,
    image: '/images/articles/recipe-buche-noel.webp',
    tags: ['бюш де ноэль', 'bûche de noël', 'рождественское полено', 'бисквит роле', 'масляный крем', 'энтрме'],
    date: '2026-06-12',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/buche-de-noel-au-chocolat.html',
    sourceLabel: 'Mercotte',
    recipeData: {
      prepTime: 'PT1H', cookTime: 'PT12M', yield: '1 бюш 25 см / 6-8 порций',
      ingredients: ['яйца 4 шт', 'сахар 100 г', 'мука 80 г', 'какао-порошок 20 г', 'яичные желтки 5 шт', 'сахар для сиропа 150 г', 'вода 50 г', 'сливочное масло 200 г', 'ром 1 ст. л.']
    },
    faq: [
      { question: 'Почему бисквит для бюша трескается при сворачивании?', answer: 'Чаще всего из-за пересушки: передержанный в духовке бисквит ломается. Пеките 8-12 минут, сворачивайте тёплым (не горячим и не холодным) во влажном полотенце и пропитывайте сиропом.' },
      { question: 'Какой крем выбрать — масляный или ганаш монте?', answer: 'Классика — crème au beurre на сиропе 118°C: стабильна, держит форму и готовится накануне. Ганаш монте (1/3 шоколада, 2/3 сливок) легче и современнее; Valrhona советует именно её.' },
      { question: 'Можно ли приготовить бюш заранее?', answer: 'Да. Рулет хранится в холоде сутки, а энтрме-бюш собирают и замораживают за 3 недели или месяц (Mercotte, Valrhona), оставляя на день только глазировку и декор.' }
    ]
  },

  {
    id: 'recipe-chausson-aux-pommes',
    title: 'Шоссон о пом: французский слоёный пирожок с яблоком',
    excerpt: 'Шоссон о пом — французский пирожок из слоёного теста с яблочным компотом. История из Сан-Кале, формовка полумесяцем, золочение, разрезы и разбор ошибок.',
    content: body('Шоссон о пом: французский слоёный пирожо', 'recipe-chausson-aux-pommes'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Académie du Goût (Mercotte), Wikipédia',
    readTime: 8,
    image: '/images/articles/recipe-chausson-aux-pommes.webp',
    tags: ['шоссон', 'шоссон о пом', 'слоёное тесто', 'яблочный компот', 'французская выпечка', 'pâte feuilletée'],
    date: '2026-06-17',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/chaussons-aux-pommes--5',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT25M', yield: '6-8 шоссонов',
      ingredients: ['Слоёное тесто (pâte feuilletée pur beurre) 500 г', 'Яблоки reinette или golden 800 г', 'Сахар 70 г', 'Сливочное масло 25 г', 'Лимонный сок 1/2 лимона', 'Ваниль 1/2 стручка', 'Корица щепотка', 'Яйцо для золочения 1 шт', 'Соль щепотка']
    },
    faq: [
      { question: 'Почему выпечка называется «шоссон»?', answer: 'Chausson по-французски значит «тапок». С XVIII века так называют изделия, которые из круга складывают полумесяцем, будто «обувая» начинку в тесто. Складки и разрезы на нём напоминают старинные штаны-шоссы (chausses).' },
      { question: 'Почему шоссон раскрывается при выпечке?', answer: 'Из-за плохо запечатанных краёв и давления пара изнутри. Начинку кладут холодной и понемногу, воздух выгоняют, края прижимают вилкой и делают маленькое отверстие-cheminée для выхода пара.' },
      { question: 'Как избежать сырого дна?', answer: 'Компот должен быть густым (сухим) и полностью холодным. Горячая начинка топит масло в тесте и мешает слоению; перед сборкой компот выдерживают в холодильнике.' }
    ]
  },

  {
    id: 'recipe-pain-au-chocolat',
    title: 'Пан о шокола (chocolatine): слоёная булочка с шоколадом',
    excerpt: 'Пан о шокола (pain au chocolat) — французская viennoiserie из дрожжевого слоёного теста. Детрамп, тураж, шоколадные бруски, расстойка и выпечка по-французски.',
    content: body('Пан о шокола (chocolatine): слоёная було', 'recipe-pain-au-chocolat'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Academie du Gout, Wikipedia',
    readTime: 7,
    image: '/images/articles/recipe-pain-au-chocolat.webp',
    tags: ['пан о шокола', 'pain au chocolat', 'шоколатин', 'виеннуазери', 'слоёное дрожжевое тесто', 'тураж'],
    date: '2026-06-22',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/pain-au-chocolat-facile.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT4H', cookTime: 'PT18M', yield: '8-10 пан о шокола',
      ingredients: ['Мука T45 — 250 г', 'Мука T55 — 250 г', 'Соль — 10 г', 'Сахар — 50 г', 'Свежие дрожжи — 25 г', 'Тёплое молоко — 150 мл', 'Тёплая вода — 100 мл', 'Яйцо — 1 шт', 'Масло в тесто — 50 г', 'Масло для туража (beurre de tourage) — 250 г', 'Шоколадные бруски 44% — 16 шт', 'Яйцо для дорюр — 1 шт']
    },
    faq: [
      { question: 'Пан о шокола и шоколатин (chocolatine) — это одно и то же?', answer: 'Да. Это два региональных названия одной viennoiserie: на юго-западе Франции говорят chocolatine, в остальной стране — pain au chocolat.' },
      { question: 'Какое тесто нужно для пан о шокола?', answer: 'Дрожжевое слоёное — pate levee feuilletee (PLF), а не обычное бездрожжевое слоёное. Оно сочетает дрожжевую основу и тураж со сливочным маслом.' },
      { question: 'Почему масло вытекает при выпечке?', answer: 'Масло растопилось во время туража (тесто было теплее 20°C) или не соблюдены паузы охлаждения. Тесто и масло должны быть одинаково холодными и пластичными.' }
    ]
  },

  {
    id: 'recipe-nougat-montelimar',
    title: 'Нуга де Монтелимар: белая нуга Прованса на меду',
    excerpt: 'Нуга де Монтелимар (nougat de Montelimar) — белая нуга Прованса из лавандового мёда, взбитых белков и не менее 30% миндаля. Рецептура, температуры варки и ошибки.',
    content: body('Нуга де Монтелимар: белая нуга Прованса ', 'recipe-nougat-montelimar'),
    category: 'recipes',
    author: 'Meilleur du Chef, Chef Simon, Wikipedia, INAO',
    readTime: 6,
    image: '/images/articles/recipe-nougat-montelimar.webp',
    tags: ['нуга', 'nougat de Montelimar', 'белая нуга', 'лавандовый мёд', 'миндаль', 'прованские сладости'],
    date: '2026-06-27',
    sourceUrl: 'https://www.meilleurduchef.com/en/recipe/nougat.html',
    sourceLabel: 'Meilleur du Chef',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT25M', yield: 'около 1,2 кг нуги',
      ingredients: ['Лавандовый мёд — 250 г', 'Сахар — 250 г', 'Сироп глюкозы — 100 г', 'Вода — 65 г', 'Яичные белки — 55 г', 'Обжаренный миндаль — 300 г', 'Зелёные фисташки — 50 г', 'Вафельная бумага (feuille azyme) — 2 листа', 'Стручок ванили — 1 шт']
    },
    faq: [
      { question: 'Сколько миндаля должно быть в нуге де Монтелимар?', answer: 'По регламенту — не менее 30% миндаля (или 28% миндаля и 2% фисташек) и не менее 25% мёда среди сахаров, из которых минимум 7% лавандового мёда из Франции.' },
      { question: 'До какой температуры варить сироп для нуги?', answer: 'Для мягкой нуги (nougat tendre) сироп доводят примерно до 145°C, мёд — до 125-130°C. При 150°C и выше нуга становится твёрдой и хрустящей.' },
      { question: 'Почему нуга липнет и не застывает?', answer: 'Чаще всего недоварен сироп (нужен petit casse около 145°C), плохо взбиты белки или высокая влажность. Помогает досушивание массы и хранение при 15-18°C, но не в холодильнике.' }
    ]
  },

  {
    id: 'recipe-calisson',
    title: 'Калиссоны из Экса: рецепт и история прованской сладости',
    excerpt: 'Калиссоны Экс-ан-Прованса (calissons d\'Aix): паста из цукатов дыни и миндаля на облатке под королевской глазурью. История, состав, реальный статус названия и пошаговый рецепт.',
    content: body('Калиссоны из Экса: рецепт и история пров', 'recipe-calisson'),
    category: 'recipes',
    author: 'Mercotte, Chef Simon, Union des Fabricants de Calisson d\'Aix, Le Roy René',
    readTime: 7,
    image: '/images/articles/recipe-calisson.webp',
    tags: ['калиссоны', 'прованская кухня', 'цукаты дыни', 'миндаль', 'глазурь рояль', 'IGP'],
    date: '2026-07-01',
    // Research correction 2026-09-16: снято ложное утверждение «защищено IGP с 2002 года».
    // На эту дату IGP calisson d'Aix не зарегистрирована — досье незавершено.
    updatedAt: '2026-09-16',
    sourceUrl: 'https://www.mercotte.fr/2010/01/13/les-calissons-d-aix-maison/',
    sourceLabel: 'Mercotte',
    recipeData: {
      prepTime: 'PT1H', cookTime: 'PT10M', yield: 'около 30 калиссонов',
      ingredients: ['миндальная мука 250 г', 'сахарная пудра 180 г', 'цукаты дыни 200 г', 'цукаты апельсиновой цедры 40 г', 'цукаты лимона 20 г', 'вода флёрдоранж 40 мл', 'лист облатки (pain azyme) 2 шт', 'яичный белок 1 шт', 'сахарная пудра для глазури 180 г', 'сок лимона несколько капель']
    },
    faq: [
      { question: 'Можно ли заменить цукаты дыни в калиссонах?', answer: 'Цукаты дыни (в идеале дыни из Кавайона) — это подпись калиссона, они дают около 80 процентов фруктовой части. Часть массы иногда заменяют цукатами абрикоса, но регламент IGP предписывает именно дыню.' },
      { question: 'Зачем калиссону лист облатки снизу?', answer: 'Pain azyme (тонкий лист гостии из картофельного крахмала и воды) служит несклеивающимся основанием, держит мягкую пасту и отсылает к церковному происхождению сладости.' },
      { question: 'Сколько и как хранить калиссоны?', answer: 'В герметичной коробке при комнатной температуре, вдали от влаги, калиссоны сохраняют мягкость несколько недель. Холодильник не нужен и даже вреден: от сырости глазурь тускнеет.' }
    ]
  },

  {
    id: 'recipe-tarte-normande',
    title: 'Тарт норманд: яблочный пирог Нормандии с кальвадосом',
    excerpt: 'Тарт норманд (tarte normande) — яблочный тарт с кремовой заливкой из яиц, крем-фреша, сахара и кальвадоса. История, отличие от обычного, рецепт и техника.',
    content: body('Тарт норманд: яблочный пирог Нормандии с', 'recipe-tarte-normande'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Normandie Tourisme, Marmiton',
    readTime: 6,
    image: '/images/articles/recipe-tarte-normande.webp',
    tags: ['тарт норманд', 'яблочный пирог', 'нормандская кухня', 'кальвадос', 'крем-фреш', 'migaine'],
    date: '2026-07-04',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/tarte-normande--3',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT40M', yield: '1 тарт 26 см / 8 порций',
      ingredients: ['тесто pâte brisée 1 форма', 'яблоки Reine des Reinettes 4-5 шт', 'яйца 3 шт', 'густой крем-фреш 200 г', 'сахар 100 г', 'миндальная мука 60 г', 'кальвадос 2 ст. л.', 'ванильный сахар 1 пакетик', 'миндальные лепестки 30 г']
    },
    faq: [
      { question: 'Чем тарт норманд отличается от обычного яблочного тарта?', answer: 'В классическом яблочном тарте — компот и тонкие ломтики яблок без крема. В нормандском поверх яблок заливают appareil (migaine) из яиц, крем-фреша и сахара с кальвадосом, часто с миндальной мукой, поэтому начинка получается кремовой и нежной.' },
      { question: 'Обязателен ли кальвадос в тарт норманд?', answer: 'Кальвадос AOC — это ароматная подпись Нормандии, но традиционно он факультативен. Его кладут около двух столовых ложек; при желании заменяют ванилью или ложкой яблочного сидра.' },
      { question: 'Какие яблоки лучше для тарт норманд?', answer: 'Reine des Reinettes, Boskoop и Reinette grise. Они ароматные, держат форму при выпечке и не дают лишней воды, поэтому заливка не становится слишком жидкой.' }
    ]
  },

  {
    id: 'recipe-blanc-manger',
    title: 'Бланманже: французский миндальный десерт на желатине',
    excerpt: 'Бланманже (blanc-manger) — холодный десерт из миндального молока, сливок и желатина: история со Средневековья, рецептура, техника, démoulage и coulis.',
    content: body('Бланманже: французский миндальный десерт', 'recipe-blanc-manger'),
    category: 'recipes',
    author: 'Wikipédia, Chef Simon, Meilleur du Chef, Larousse',
    readTime: 7,
    image: '/images/articles/recipe-blanc-manger.webp',
    tags: ['бланманже', 'blanc-manger', 'миндальное молоко', 'желатин', 'холодный десерт', 'coulis fruits rouges'],
    date: '2026-07-06',
    sourceUrl: 'https://fr.wikipedia.org/wiki/Blanc-manger',
    sourceLabel: 'Wikipédia',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT10M', yield: '6 порций',
      ingredients: ['Миндаль очищенный 300 г', 'Молоко цельное 400 мл', 'Сливки 30% 200 мл', 'Сахар 100 г', 'Желатин листовой 6 г', 'Ваниль 1 стручок', 'Экстракт горького миндаля несколько капель', 'Ягоды красные 250 г', 'Сахарная пудра 30 г']
    },
    faq: [
      { question: 'Чем желатин отличается от агар-агара в бланманже?', answer: 'Желатин распускают в тёплой жидкости без кипения, он даёт нежное дрожащее желе. Агар-агар обязательно кипятят около минуты, и он застывает плотнее; по данным Vahine, берут примерно 2 г на 0,5 л массы.' },
      { question: 'Почему бланманже не застыл?', answer: 'Желатин не растворился до конца или его слишком мало, либо агар не довели до кипения. На 600-700 мл жидкости берут около 6 г листового желатина и охлаждают 4-5 часов.' },
      { question: 'С чем подают бланманже?', answer: 'Классически с coulis из красных ягод (малина, клубника). Ягоды прогревают недолго при температуре около 100°C, чтобы сохранить яркий алый цвет и блеск.' }
    ]
  },

  {
    id: 'recipe-marrons-glaces',
    title: 'Марон глясе: засахаренные каштаны, рецепт и история',
    excerpt: 'Марон глясе (marrons glacés) — каштаны, засахаренные в сиропе за несколько дней. История из Пьемонта и Ардеша, техника confisage, глазурь и ошибки.',
    content: body('Марон глясе: засахаренные каштаны, рецеп', 'recipe-marrons-glaces'),
    category: 'recipes',
    author: 'Wikipédia, Chef Simon, Académie du Goût, Clément Faugier',
    readTime: 6,
    image: '/images/articles/recipe-marrons-glaces.webp',
    tags: ['марон глясе', 'marrons glacés', 'засахаренные каштаны', 'confisage', 'Клеман Фожье', 'crème de marrons'],
    date: '2026-07-09',
    sourceUrl: 'https://fr.wikipedia.org/wiki/Marron_glac%C3%A9',
    sourceLabel: 'Wikipédia',
    recipeData: {
      prepTime: 'PT2H', cookTime: 'PT96H', yield: 'около 40 каштанов (1 кг)',
      ingredients: ['Каштаны marrons очищенные 1 кг', 'Сахар 1,5 кг', 'Вода 1,5 л', 'Глюкоза сироп 150 г', 'Ваниль 2 стручка', 'Сахарная пудра 100 г', 'Стерильный тюль для обёртки']
    },
    faq: [
      { question: 'В чём разница между châtaigne и marron?', answer: 'Для марон глясе берут marron — улучшенный сорт каштана без внутренней перегородки (cloison): орех цельный, не разделён плёнкой на дольки. Обычная châtaigne разгорожена и чаще крошится, хуже держит форму.' },
      { question: 'Сколько дней готовят марон глясе?', answer: 'Засахаривание (confisage) длится обычно 4-7 дней: каждый день сироп доводят до кипения и заливают им каштаны, постепенно повышая плотность с 20-25° до 32-35° по шкале Боме. Для очень крупных плодов процесс растягивается до трёх недель.' },
      { question: 'Почему каштаны разваливаются?', answer: 'Их переварили в начале, мешали ложкой или варили в сиропе на сильном огне. Берите крупные целые marrons, недоваривайте до плотности, оборачивайте по два в тюль и держите сироп на самом слабом кипении.' }
    ]
  },

  {
    id: 'recipe-tarte-au-chocolat',
    title: 'Тарт о шокола: французский шоколадный тарт на ганаше',
    excerpt: 'Настоящий tarte au chocolat: хрустящая pâte sucrée, выпеченная вслепую, и шелковистая ганаш. Пропорции, температуры, техника и разбор ошибок.',
    content: body('Тарт о шокола: французский шоколадный та', 'recipe-tarte-au-chocolat'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Académie du Goût, Valrhona',
    readTime: 6,
    image: '/images/articles/recipe-tarte-au-chocolat.webp',
    tags: ['тарт о шокола', 'tarte au chocolat', 'ганаш', 'pâte sucrée', 'шоколадный тарт', 'французская выпечка'],
    date: '2026-06-04',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/tarte-au-chocolat--13',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT25M', yield: '1 тарт 22 см / 8 порций',
      ingredients: ['Мука 250 г', 'Сливочное масло 150 г', 'Сахарная пудра 90 г', 'Миндальная мука 30 г', 'Яйцо 1 шт', 'Тёмный шоколад 60-70% 200 г', 'Сливки 33-35% 250 г', 'Сливочное масло для ганаша 40 г', 'Соль щепотка', 'Ваниль']
    },
    faq: [
      { question: 'Чем тарт о шокола отличается от шоколадного гато?', answer: 'Тарт о шокола — это выпеченная вслепую песочная основа pâte sucrée, залитая невыпекаемой ганашью из шоколада и сливок. Гато — это цельное бисквитное или флан-тесто, выпекаемое вместе с шоколадом.' },
      { question: 'Какой шоколад брать для ганаша?', answer: 'Тёмный кувертюр 60-70% какао. Более крепкий (например, 80%) даёт жёсткую, ломкую ганашь; молочный и белый требуют иных пропорций из-за большей доли жира.' },
      { question: 'Нужно ли запекать ганашь в духовке?', answer: 'Классически нет: ганашь заливают в холодный испечённый корж и дают ей стабилизироваться при комнатной температуре или в холоде. Некоторые чефы подсушивают её в остывающей духовке 10-15 минут для более плотной текстуры.' }
    ]
  },

  {
    id: 'recipe-creme-caramel',
    title: 'Крем-карамель: французская crème renversée с карамелью',
    excerpt: 'Настоящая crème caramel: карамель на дне формы, нежный заварной крем на яйцах, выпечка на водяной бане и переворот. Пропорции, температуры, ошибки.',
    content: body('Крем-карамель: французская crème renvers', 'recipe-creme-caramel'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Marmiton, Wikipédia',
    readTime: 6,
    image: '/images/articles/recipe-creme-caramel.webp',
    tags: ['крем карамель', 'crème caramel', 'crème renversée', 'заварной крем', 'карамель', 'французский десерт'],
    date: '2026-06-09',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/creme-renversee-au-caramel--5',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT1H', yield: '6 порций',
      ingredients: ['Молоко цельное 500 мл', 'Сливки 33% 250 мл', 'Сахар для крема 150 г', 'Сахар для карамели 250 г', 'Яйца целые 6 шт', 'Желтки 4 шт', 'Ваниль 2 стручка', 'Вода для карамели 2 ст. л.']
    },
    faq: [
      { question: 'Чем крем-карамель отличается от крем-брюле?', answer: 'Крем-карамель — это заварной крем, выпеченный на водяной бане и перевёрнутый на жидкую карамель, которая стекает соусом. Крем-брюле не переворачивают, а карамельную корочку пламенем горелки создают сверху перед подачей.' },
      { question: 'Почему карамель горчит?', answer: 'Сахар переварили. Нужный цвет — янтарный, близкий к коньяку, с ореховым ароматом. Тёмно-коричневая карамель уже горькая и не спасается.' },
      { question: 'Почему в креме появились пузырьки и дырочки?', answer: 'Вода в водяной бане закипела или массу слишком взбили. Держите баню ниже кипения, размешивайте мягко и процеживайте смесь перед выпечкой.' }
    ]
  },

  {
    id: 'recipe-mousse-au-chocolat',
    title: 'Шоколадный мусс на белках — французская техника и рецепт',
    excerpt: 'Как приготовить mousse au chocolat на шесть порций, вмешать белки без потери объёма и понять, почему мусс оседает. Чем отличается взбитый ганаш.',
    content: body('Шоколадный мусс', 'recipe-mousse-au-chocolat'),
    category: 'recipes',
    author: 'École Valrhona, Meilleur du Chef, Swissmilk, INRAE',
    readTime: 6,
    image: '/images/articles/recipe-mousse-au-chocolat.webp',
    tags: ['mousse au chocolat', 'шоколадный мусс', 'тёмный шоколад', 'взбитые белки', 'ганаш', 'Эрве Тис'],
    date: '2026-06-11', updatedAt: '2027-01-01',
    sourceUrl: 'https://www.valrhona.com/fr/l-ecole-valrhona/decouvrir-l-ecole-valrhona/lexique-du-chocolat/mousse-au-chocolat',
    sourceLabel: 'École Valrhona · Mousse au chocolat',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT0M', yield: '6 порций',
      ingredients: ['Тёмный шоколад 70% — 200 г', 'Пастеризованные яйца — 6 шт.', 'Сахар — 30 г', 'Щепотка соли', 'Сливочное масло — 30 г (по желанию)', 'Ванильный экстракт — по вкусу (по желанию)']
    },
    faq: [
      { question: 'Почему шоколадный мусс получается зернистым?', answer: 'Проверьте основу перед добавлением пены. Остывший шоколад может схватиться крупинками, а слишком сухая белковая пена оставляет хлопья.' },
      { question: 'Можно ли приготовить мусс без яиц?', answer: 'Да. В варианте Эрве Тиса взбивают эмульсию шоколада и воды при охлаждении. Для него нужны отдельные пропорции.' },
      { question: 'Сколько охлаждать шоколадный мусс?', answer: 'В этой версии проверьте порцию через два часа в холодильнике при температуре не выше 4 °C. Если середина ещё течёт, продолжайте охлаждение до четырёх часов.' }
    ]
  },

  {
    id: 'recipe-fondant-chocolat',
    title: 'Фондан о шокола: фондан, муалё и кулан',
    excerpt: 'Шоколадный фондан, муалё и кулан: различия текстур, история десерта Мишеля Браса и технология выпечки.',
    content: body('Фондан о шокола: секрет жидкого шоколадн', 'recipe-fondant-chocolat'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Academie du Gout, Michel Bras',
    readTime: 6,
    image: '/images/articles/recipe-fondant-chocolat.webp',
    tags: ['фондан о шокола', 'fondant au chocolat', 'кулан', 'moelleux', 'Мишель Брас', 'шоколадный десерт'],
    date: '2026-06-14',
    updatedAt: '2026-11-27',
    sourceUrl: 'https://chefsimon.com/gourmets/sarah/recettes/le-meilleur-fondant-au-chocolat-du-monde-2a4180c6-c3ac-465a-8910-a07dd728d99e',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT20M', cookTime: 'PT15M', yield: '6 порций',
      ingredients: ['Тёмный шоколад 70% - 200 г', 'Сливочное масло - 150 г', 'Яйца - 4 шт', 'Сахар - 100 г', 'Мука - 50 г', 'Щепотка соли']
    },
    faq: [
      { question: 'В чём разница между фондан и муалё о шокола?', answer: 'В этом разборе фондан — влажный и тающий, муалё — мягкий и воздушный, ближе к кексу. На текстуру влияют рецептура и режим выпечки; названия не универсальны.' },
      { question: 'Как получить текучую начинку кулана?', answer: 'Используйте проверенную рецептуру с отдельной вставкой из ганаша, как в конструкции Мишеля Браса. Бисквит с мукой и яйцами должен пропечься; не добивайтесь текучести за счёт сырого теста.' },
      { question: 'Почему фондан прилипает к форме?', answer: 'Форму нужно щедро смазать маслом и присыпать мукой или какао. После выпечки дайте фондану постоять 10-15 минут, прежде чем вынимать.' }
    ]
  },

  {
    id: 'recipe-pain-perdu',
    title: 'Пан пердю (pain perdu): французские гренки из чёрствого хлеба',
    excerpt: 'Пан пердю — классический французский десерт из чёрствого хлеба: история, пропорции молочно-яичного аппарата, тремпаж и жарка на масле, разбор ошибок.',
    content: body('Пан пердю (pain perdu): французские грен', 'recipe-pain-perdu'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Academie du Gout, fr.wikipedia',
    readTime: 6,
    image: '/images/articles/recipe-pain-perdu.webp',
    tags: ['пан пердю', 'французские гренки', 'pain perdu', 'чёрствый хлеб', 'бриошь', 'антигаспи'],
    date: '2026-06-19',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/pain-perdu--10',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT15M', cookTime: 'PT10M', yield: '4 порции (6-8 ломтиков)',
      ingredients: ['чёрствая бриошь или багет — 6-8 ломтиков', 'молоко цельное — 500 мл', 'яйца — 3-4 шт', 'сахар — 60-75 г', 'сахар ванильный — 1 пакетик', 'сливочное масло — 40 г', 'сахарная пудра для подачи', 'щепотка соли']
    },
    faq: [
      { question: 'Почему десерт называется pain perdu, то есть «потерянный хлеб»?', answer: 'Потому что чёрствый хлеб, который иначе выбросили бы, «спасают» от потери: его размачивают и обжаривают. Это старинное антигаспи-блюдо бедной кухни.' },
      { question: 'Какой хлеб брать для пан пердю?', answer: 'Чёрствый хлеб 2-3-дневной давности: багет, пан-де-ми или, для роскошной версии, бриошь. Свежий хлеб размокает и разваливается.' },
      { question: 'Как долго вымачивать ломтики в аппарате?', answer: 'Плотный багет — до 10 секунд с каждой стороны, мягкий пан-де-ми — 3-5 секунд. Хлеб должен пропитаться, но не расползаться в руках.' }
    ]
  },

  {
    id: 'recipe-chou-chantilly',
    title: 'Шу шантийи (chou chantilly): заварные с кремом по-французски',
    excerpt: 'Шу шантийи — заварные пирожные из pate a choux с кремом шантийи: заварное тесто, дессешман, кракелен, крем дипломат, сборка и разбор главных ошибок.',
    content: body('Шу шантийи (chou chantilly): заварные с ', 'recipe-chou-chantilly'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Mercotte, fr.wikipedia',
    readTime: 6,
    image: '/images/articles/recipe-chou-chantilly.webp',
    tags: ['шу шантийи', 'заварное тесто', 'pate a choux', 'крем шантийи', 'кракелен', 'крем дипломат'],
    date: '2026-06-24',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/pate-a-choux-et-eclairs',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT30M', yield: 'около 20 заварных',
      ingredients: ['вода — 125 мл', 'молоко цельное — 125 мл', 'сливочное масло — 100 г', 'мука Т45/Т55 — 150 г', 'яйца — 250 г (около 5 шт)', 'соль — 3 г', 'сливки 30-35% — 500 мл', 'сахарная пудра — 50 г', 'ваниль — 1 стручок']
    },
    faq: [
      { question: 'Почему заварные (choux) опадают после выпечки?', answer: 'Чаще всего тесто недостаточно высушено (дессешман) или духовку открыли слишком рано. Недосушенная панада даёт плоские опадающие choux.' },
      { question: 'Сколько яиц добавлять в заварное тесто?', answer: 'Не по счёту, а по консистенции. Меркотт советует брать вес яиц, равный весу жидкости. Тесто готово, когда борозда от лопатки медленно затягивается.' },
      { question: 'Зачем нужен кракелен на заварных?', answer: 'Диск из масла, муки и сахара при выпечке обволакивает chou, не даёт ему трескаться и обеспечивает ровную круглую форму и хрустящую сладкую корочку.' }
    ]
  },

  {
    id: 'recipe-savarin',
    title: 'Саварен: французский ромовый торт-корона с сиропом',
    excerpt: 'Классический французский саварен (savarin): дрожжевая pâte levée, пропитка сиропом с ромом или кирш, шантийи и фрукты. История братьев Жюльен, техника и ошибки.',
    content: body('Саварен: французский ромовый торт-корона', 'recipe-savarin'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Academie du Gout, Alain Ducasse',
    readTime: 6,
    image: '/images/articles/recipe-savarin.webp',
    tags: ['саварен', 'savarin', 'французская выпечка', 'дрожжевое тесто', 'сироп имбибаж', 'ромовый торт'],
    date: '2026-06-29',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/savarin-et-baba',
    sourceLabel: 'Chef Simon',
    recipeData: {
      prepTime: 'PT45M', cookTime: 'PT20M', yield: '1 саварен-корона на 8 порций',
      ingredients: ['мука 250 г', 'свежие дрожжи 10 г', 'яйца 4 шт', 'сливочное масло 100 г', 'сахар 15 г', 'соль 5 г', 'вода для сиропа 500 мл', 'сахар для сиропа 200 г', 'ром 80 мл', 'сливки 33% 200 мл', 'свежие фрукты для центра']
    },
    faq: [
      { question: 'Чем саварен отличается от бабы ромовой?', answer: 'Саварен выпекают в кольцевой форме-короне и делают из того же дрожжевого теста, но без изюма; бабу пекут в форме-бочонке, а в тесто добавляют изюм. Полое кольцо саварена наполняют кремом или фруктами.' },
      { question: 'При какой температуре пропитывать саварен сиропом?', answer: 'Изделие должно быть тёплым (около 40 градусов), а сироп горячим, но не кипящим. Ром добавляют, когда сироп остыл до 60-70 градусов, чтобы сохранить аромат. Пропитывают в несколько приёмов.' },
      { question: 'Почему саварен получается сухим или, наоборот, разваливается?', answer: 'Сухой саварен - результат слишком холодного или недостаточного сиропа. Раскисший, разваливающийся - от слишком горячего сиропа, вылитого разом. Нужен тёплый мякиш, тёплый сироп и пропитка порциями.' }
    ]
  },

  {
    id: 'recipe-tarte-au-sucre',
    title: 'Тарт о сюкр: сахарный тарт Севера Франции',
    excerpt: 'Тарт о сюкр (tarte au sucre) — бриошная основа с вержуазой, кремом и маслом. История сахарного тарта Севера, рецептура, техника и разбор ошибок.',
    content: body('Тарт о сюкр: сахарный тарт Севера Франци', 'recipe-tarte-au-sucre'),
    category: 'recipes',
    author: 'Chef Simon, Academie du Gout, 750g, Wikipedia FR',
    readTime: 7,
    image: '/images/articles/recipe-tarte-au-sucre.webp',
    tags: ['тарт о сюкр', 'tarte au sucre', 'сахарный тарт', 'вержуаза', 'кухня Севера Франции', 'бриошное тесто'],
    date: '2026-07-02',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/tarte-sucre.html',
    sourceLabel: 'Meilleur du Chef — Tarte au sucre',
    recipeData: {
      prepTime: 'PT40M', cookTime: 'PT25M', yield: '1 тарт 26-28 см (6-8 порций)',
      ingredients: ['Мука 250 г', 'Молоко тёплое 100 мл', 'Сливочное масло мягкое 50 г', 'Яйцо 1 шт', 'Сахар 20 г', 'Пекарские дрожжи 1 пакетик (или 12 г свежих)', 'Соль 1 щепотка', 'Вержуаза бурая 120 г', 'Сливки жирные 100 мл', 'Яйцо для заливки 1 шт', 'Масло для верха 30 г']
    },
    faq: [
      { question: 'Чем отличается вержуаза от кассонада?', answer: 'Вержуаза (vergeoise) — свекловичный сахар из остаточного сиропа, мягкий, влажный, с карамельным вкусом. Классический кассонад — тростниковый, сухой, с ванильными нотами. На Севере Франции и в Бельгии вержуазу часто называют кассонадом.' },
      { question: 'Почему тарт о сюкр делают на дрожжевом тесте, а не на песочном?', answer: 'Настоящий тарт Севера — это pâte levée, бриошная дрожжевая основа. Мягкий пышный мякиш даёт контраст с карамелизованным сахаром сверху. Песочная основа с заливкой — это уже квебекская версия tarte au sucre.' },
      { question: 'При какой температуре выпекать тарт о сюкр?', answer: 'Около 170-180 °C примерно 20-25 минут. Ориентир — золотистая корочка и запах карамели. Пересушивать нельзя: при слишком долгой выпечке мякиш становится сухим, а сахар горчит.' }
    ]
  },

  {
    id: 'recipe-beignets',
    title: 'Бенье: французские пончики Марди Гра',
    excerpt: 'Бенье (beignets) — французские дрожжевые пончики во фритюре. Пышное тесто, температура масла 170-180 °C, сахарная пудра. Рецепт, история Марди Гра и ошибки.',
    content: body('Бенье: французские пончики Марди Гра', 'recipe-beignets'),
    category: 'recipes',
    author: 'Chef Simon, Academie du Gout, Atelier des Chefs, Wikipedia FR',
    readTime: 6,
    image: '/images/articles/recipe-beignets.webp',
    tags: ['бенье', 'beignets', 'французские пончики', 'марди гра', 'бунь', 'пончики во фритюре'],
    date: '2026-07-05',
    sourceUrl: 'https://www.meilleurduchef.com/fr/recette/dessert/beignet-sucre-dessert.html',
    sourceLabel: 'Meilleur du Chef — Beignet',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT15M', yield: 'около 20 пончиков',
      ingredients: ['Мука 500 г', 'Молоко тёплое 250 мл', 'Сливочное масло мягкое 60 г', 'Яйца 2 шт', 'Сахар 70 г', 'Дрожжи свежие 20 г (или 7 г сухих)', 'Соль 1 щепотка', 'Вода флёрдоранж 1 ст. л.', 'Масло для фритюра 1-1,5 л', 'Сахарная пудра для посыпки']
    },
    faq: [
      { question: 'Какой должна быть температура масла для бенье?', answer: 'Оптимально 170-180 °C. Слишком холодное масло тесто впитывает, и пончики выходят жирными; слишком горячее — они подгорают снаружи и остаются сырыми внутри. Без термометра проверяют кусочком теста: он должен всплывать медленно и румяниться постепенно.' },
      { question: 'Чем бенье отличаются от бунь (bugnes) и мервей?', answer: 'Бенье на дрожжевом тесте — пышные и объёмные. Бунь лионские тоньше и в форме узелка, мервей с юго-запада плотнее и часто с флёрдоранж, орейетт из Прованса тонкие и хрустящие. Все это семья карнавальных пончиков Марди Гра.' },
      { question: 'Почему бенье получаются жирными?', answer: 'Главная причина — недостаточная температура масла: тесто впитывает жир вместо того, чтобы быстро схватиться. Также виновато слишком жидкое или недорасстоявшееся тесто. После жарки выкладывайте пончики на решётку, а не сразу на бумагу.' }
    ]
  },

  {
    id: 'recipe-gaufres',
    title: 'Гофры: бельгийские вафли Брюссель и Льеж дома',
    excerpt: 'Настоящие бельгийские гофры (gaufres): лёгкая брюссельская на дрожжах и взбитых белках и плотная льежская на жемчужном сахаре. Рецепты, тесто, вафельница, ошибки.',
    content: body('Гофры: бельгийские вафли Брюссель и Льеж', 'recipe-gaufres'),
    category: 'recipes',
    author: 'Chef Simon, Meilleur du Chef, Academie du Gout, Marmiton',
    readTime: 6,
    image: '/images/articles/recipe-gaufres.webp',
    tags: ['гофры', 'вафли бельгийские', 'gaufres', 'гофра брюссельская', 'гофра льежская', 'жемчужный сахар'],
    date: '2026-07-08',
    sourceUrl: 'https://chefsimon.com/gourmets/chef-simon/recettes/gaufres--5',
    sourceLabel: 'Chef Simon — Gaufres',
    recipeData: {
      prepTime: 'PT30M', cookTime: 'PT4M', yield: 'около 10 гофр',
      ingredients: ['мука 500 г', 'молоко 500 мл', 'газированная вода 200 мл', 'свежие дрожжи 20 г', 'яйца 4 шт', 'сливочное масло 200 г', 'сахар 15 г', 'соль щепотка', 'жемчужный сахар 200 г для льежских', 'сахарная пудра для подачи']
    },
    faq: [
      { question: 'Чем гофра брюссельская отличается от льежской?', answer: 'Брюссельская - лёгкая и хрустящая, из жидкого дрожжевого теста со взбитыми белками, прямоугольная, несладкая, служит основой под фрукты и шантийи. Льежская - плотная, из бриошного теста с жемчужным сахаром, овальная и сладкая сама по себе.' },
      { question: 'Что такое жемчужный сахар и чем его заменить?', answer: 'Жемчужный сахар (sucre perlé) - крупные термостойкие крупинки, которые карамелизуются и дают хруст в льежской гофре. Исторически использовали леденцовый сахар (candi). Его добавляют в самом конце, чтобы он не растворился.' },
      { question: 'Почему гофры получаются мягкими и не хрустят?', answer: 'Причина - недостаточно горячая вафельница, слишком короткая выпечка или пар. Прогрейте прибор до 180-200 градусов, не открывайте раньше 3-4 минут и остужайте гофры на решётке, не складывая стопкой.' }
    ]
  },

]
// ─── SEO defaults for article images ─────────────────────────────────────────
// Keep image metadata with the article object so React cards, JSON-LD, OpenGraph
// and the custom image sitemap all speak the same language. Editors can override
// any of these fields per article; these defaults prevent weak/empty alt text.
const stripBrand = (value: string) => value.replace(/\s+—\s+Patisserie Russe$/i, '').trim()
const short = (value: string, max = 92) => {
  const clean = stripBrand(value).replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 48)).trim()}…`
}

function defaultImageTitle(article: Article) {
  return short(article.title, 80)
}

function defaultImageAlt(article: Article) {
  // All 155 legacy covers are generated editorial artwork, not documentary
  // photography. The alt must say what the image actually is and give the
  // article context; duplicating the H1 (or a keyword-stuffed legacy template)
  // is normalized away by library.ts and leaves the reader with title == alt.
  const focus = short(article.title, 60)
  if (article.category === 'recipes') {
    return `AI-иллюстрация десерта: ${focus}. Редакционный вид подачи и текстуры.`
  }
  if (article.category === 'techniques') {
    return `AI-иллюстрация техники: ${focus}. Условная рабочая стадия теста или крема.`
  }
  if (article.category === 'histoire-culinaire') {
    return `AI-иллюстрация исторического материала: ${focus}. Редакционная реконструкция.`
  }
  if (article.category === 'chiffres-gourmands') {
    return `AI-иллюстрация аналитического материала: ${focus}. Декоративный визуал.`
  }
  return `AI-иллюстрация материала: ${focus}. Редакционное изображение библиотеки.`
}

function defaultImageCaption(article: Article) {
  if (article.category === 'recipes') {
    return `${short(article.title, 86)}. Визуальная привязка рецепта: подача, текстура и технологическая логика французской школы.`
  }
  if (article.category === 'techniques') {
    return `${short(article.title, 86)}. Иллюстрация к разбору техники, температур и ошибок.`
  }
  return `${short(article.title, 96)}. Материал библиотеки Patisserie Russe / Milovi School.`
}

function imageFileName(image: string | undefined) {
  if (!image) return undefined
  const clean = image.split('?')[0]
  return clean.startsWith('/images/articles/') ? clean.slice('/images/articles/'.length) : undefined
}

for (const article of articles) {
  article.imageTitle ??= defaultImageTitle(article)
  article.imageAlt ??= defaultImageAlt(article)
  article.imageCaption ??= defaultImageCaption(article)
  // Honest provenance: every legacy cover is generated editorial artwork.
  // The article page detects this marker and emits IPTC
  // trainedAlgorithmicMedia in ImageObject / a visible AI note.
  article.imageCredit ??= 'Patisserie Russe / Milovi School — original generated editorial artwork (AI)'

  // Keep SEO dimensions and the visible hero aspect ratio tied to the real file.
  // The previous blanket 1280×800 assumption was wrong for 1408×768 and portrait
  // images, so many heroes were cropped by a too-wide wrapper.
  const fileName = imageFileName(article.image)
  const dimensions = fileName ? articleImageDimensions[fileName] : undefined
  if (dimensions) {
    article.imageWidth ??= dimensions.width
    article.imageHeight ??= dimensions.height
  } else {
    article.imageWidth ??= 1280
    article.imageHeight ??= 800
  }
}

// ─── Metadata only (no content) — safe to send to the browser ───────────────
// Use this in React client islands to avoid shipping all 155 articles' content.
// Each article page receives its own full content as a static SSG prop.
export const articlesMeta: ArticleMeta[] = articles.map(({ content: _content, ...meta }) => meta)
