/** Short labels describe the exercise. Article titles and routes stay canonical. */
export interface StudyPath {
  title: string
  question: string
  cover: string
  steps: readonly (readonly [id: string, label: string])[]
}

export const studyPaths: readonly StudyPath[] = [
  {
    title: 'Шоколад и воздух',
    question: 'Как сохранить лёгкость мусса и получить ровный срез торта?',
    cover: 'recipe-mousse-au-chocolat',
    steps: [
      ['tech-ganache-types', 'Сравнить виды ганаша'],
      ['recipe-mousse-au-chocolat', 'Вмешать взбитые белки'],
      ['tech-mousse-stability', 'Проверить устойчивость мусса'],
      ['tech-entremets-assembly', 'Собрать слои антреме'],
    ],
  },
  {
    title: 'Заварное тесто',
    question: 'Как получить полую оболочку и наполнить её кремом?',
    cover: 'recipe-eclairs-adam',
    steps: [
      ['tech-choux', 'Замесить заварное тесто'],
      ['tech-creme-pat', 'Сварить гладкий крем'],
      ['recipe-eclairs-adam', 'Собрать эклер'],
      ['recipe-profiteroles', 'Сравнить с профитролями'],
    ],
  },
  {
    title: 'Хрустящие слои',
    question: 'Почему мильфей собирают перед самой подачей?',
    cover: 'genin-millefeuille',
    steps: [
      ['tech-feuilletage', 'Разобраться в слоении'],
      ['recipe-palmiers', 'Испечь сахарные ушки'],
      ['recipe-millefeuille-inverser', 'Освоить обратное слоение'],
      ['genin-millefeuille', 'Сохранить хруст мильфея'],
    ],
  },
  {
    title: 'Кухня Эскоффье',
    question: 'Как согласовать работу поваров и вовремя подать десерт?',
    cover: 'cuisine-brigade',
    steps: [
      ['escoffier-biography', 'Познакомиться с Эскоффье'],
      ['cuisine-brigade', 'Распределить два заказа'],
      ['cuisine-sauces', 'Изучить работу соусье'],
      ['tech-glossary-cap', 'Разобрать термины кондитера'],
    ],
  },
]
