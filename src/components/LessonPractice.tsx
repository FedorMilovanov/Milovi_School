import { useEffect, useState } from 'react'

type Lesson = 'ganache' | 'insert'

const field = 'mt-1.5 block min-h-12 w-full min-w-0 rounded-lg border border-stone-400 bg-white px-3 text-base font-normal text-stone-900 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100'
const reset = 'min-h-11 text-sm font-medium text-amber-900 underline underline-offset-4 enabled:cursor-pointer disabled:hidden dark:text-amber-200'
const note = 'text-sm leading-6 text-stone-600 dark:text-stone-300'
const format = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')
const decimal = (s: string) => /^\d{1,4}([.,]\d)?$/.test(s.trim()) ? Number(s.replace(',', '.')) : NaN

// L’École Valrhona, Essentials, pp. 3–4. The extra cream belongs only to whipped ganache.
const chocolates = [
  { name: 'Guanaja', classic: 490, whipped: 360, coldCream: 910 },
  { name: 'Jivara', classic: 900, whipped: 610, coldCream: 1160 },
  { name: 'Ivoire', classic: 1150, whipped: 610, coldCream: 1160 },
  { name: 'Opalys', classic: 1215, whipped: 650, coldCream: 1200 },
]

function Ganache({ ready }: { ready: boolean }) {
  const [whipped, setWhipped] = useState(true)
  const [choice, setChoice] = useState(0)
  const [mass, setMass] = useState('364')
  const target = decimal(mass)
  const valid = target >= 50 && target <= 5000
  const chocolate = chocolates[choice]
  const parts: [string, number, string][] = [
    [chocolate.name, whipped ? chocolate.whipped : chocolate.classic, '#9f6647'],
    [whipped ? 'Сливки для нагрева' : 'Сливки', whipped ? 450 : 600, '#c59958'],
    ['Инвертный сахар', whipped ? 50 : 100, '#ae715a'],
  ]
  if (whipped) {
    parts.push(['Глюкоза', 50, '#798b6c'], ['Холодные сливки', chocolate.coldCream, '#b09883'])
  }
  const total = parts.reduce((sum, [, value]) => sum + value, 0)
  return (
    <form aria-label="Расчёт ганаша" onSubmit={e => e.preventDefault()}
      onReset={e => {
        e.preventDefault()
        setWhipped(true)
        setChoice(0)
        setMass('364')
      }}>
      <fieldset disabled={!ready} className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <legend className="sr-only">Состав партии</legend>
        <label className="col-span-2 sm:col-span-1">Ганаш
          <select className={field} value={whipped ? 'whipped' : 'classic'} onChange={e => setWhipped(e.target.value === 'whipped')}>
            <option value="whipped">Взбитый</option>
            <option value="classic">Для прослойки</option>
          </select>
        </label>
        <label>Шоколад
          <select className={field} value={choice} onChange={e => setChoice(Number(e.target.value))}>
            {chocolates.map(({ name }, i) => <option value={i} key={name}>{name}</option>)}
          </select>
        </label>
        <label>Смесь, г
          <input className={field} type="text" inputMode="decimal" value={mass} onChange={e => setMass(e.target.value)}
            aria-invalid={!valid} aria-describedby="ganache-hint" />
        </label>
      </fieldset>
      <p className={note + ' mt-3'} id="ganache-hint">Сливки 36 %. Масса смеси от 50 до 5000 г.</p>
      <div role="status" aria-atomic="true" className="my-4">
        {!valid ? <p>Проверьте массу. Можно указать один знак после запятой.</p> : <>
          <div className="mb-3 flex h-2.5 overflow-hidden rounded-full" aria-hidden="true">
            {parts.map(([name, value, color]) => <span key={name} style={{ width: value / total * 100 + '%', backgroundColor: color }} />)}
          </div>
          <dl className="divide-y divide-stone-300/70 dark:divide-stone-700">
            {parts.map(([name, value, color]) => (
              <div key={name} className="flex items-center justify-between gap-3 py-2.5 text-base">
                <dt className="flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />{name}</dt>
                <dd className="shrink-0 font-semibold tabular-nums">{format(value * target / total)} г</dd>
              </div>
            ))}
          </dl>
          <p className={note + ' mt-3'}>{whipped
            ? 'Вторую порцию сливок добавьте холодной. Перед взбиванием дайте основе выстояться в холодильнике, по возможности 12 часов.'
            : 'Для текучей прослойки используйте свежую эмульсию. Для более плотной дайте ей начать кристаллизоваться.'}</p>
        </>}
      </div>
      <p className={note}>По таблицам Valrhona Essentials, с. 3–4. Массы округлены до 0,1 г. Потери на посуде не учтены.</p>
      <button type="reset" className={reset} disabled={!ready}>Вернуть пример</button>
    </form>
  )
}

function Insert({ ready }: { ready: boolean }) {
  const [outer, setOuter] = useState('16')
  const [inner, setInner] = useState('14')
  const [square, setSquare] = useState(false)
  const a = decimal(outer)
  const b = decimal(inner)
  const validA = a >= 2 && a <= 80
  const validB = b >= 1 && b <= 80
  const fits = validA && validB && a > b
  const size = fits ? b / a * 160 : 0
  const error = !validA || !validB
    ? 'Укажите размер формы от 2 до 80 см и вставки от 1 до 80 см. Допускается один знак после запятой.'
    : a === b ? 'Зазора нет. Вставка коснётся стенок формы.' : 'Вставка больше формы. Уменьшите её размер.'
  return (
    <form aria-label="Зазор для мусса" onSubmit={e => e.preventDefault()}
      onReset={e => {
        e.preventDefault()
        setSquare(false)
        setOuter('16')
        setInner('14')
      }}>
      <fieldset disabled={!ready} className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <legend className="sr-only">Размеры формы и вставки</legend>
        <label className="col-span-2 sm:col-span-1">Тип формы
          <select className={field} value={square ? 'square' : 'circle'} onChange={e => setSquare(e.target.value === 'square')}>
            <option value="circle">Кольцо</option>
            <option value="square">Квадрат</option>
          </select>
        </label>
        <label>Форма, см<input type="text" className={field} inputMode="decimal" value={outer}
          aria-invalid={!validA} aria-describedby="insert-hint" onChange={e => setOuter(e.target.value)} /></label>
        <label>Вставка, см<input type="text" className={field} inputMode="decimal" value={inner}
          aria-invalid={!validB || (validA && a <= b)} aria-describedby="insert-hint" onChange={e => setInner(e.target.value)} /></label>
      </fieldset>
      <p id="insert-hint" className={note + ' mt-3'}>{square
        ? 'Введите длину стороны каждого квадрата. Стороны должны быть параллельны.'
        : 'Введите внутренний диаметр кольца и диаметр самой широкой части вставки.'}</p>
      <div role="status" aria-atomic="true" className="my-4">
        {fits ? <div className="grid items-center gap-3 min-[380px]:grid-cols-[112px_1fr] sm:grid-cols-[200px_1fr] sm:gap-4">
          <svg className="mx-auto w-full max-w-[128px] sm:max-w-[190px]" viewBox="0 0 180 180" aria-hidden="true">
            <rect x="10" y="10" width="160" height="160" rx={square ? 0 : 80} fill="#eed397" stroke="#996438" />
            <rect x={90-size/2} y={90-size/2} width={size} height={size} rx={square ? 0 : size/2} fill="#773b30" />
            <path d="M90 10V170M10 90H170" stroke="#f8eaca" strokeOpacity=".64" strokeDasharray="3 4" />
            <path d={`M${90+size/2} 90H170m0 -5v10M${90+size/2} 85v10`} strokeWidth="1.6" stroke="#23100c" fill="none" />
          </svg>
          <div className="min-w-0">
            <p className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">{format((a - b) * 5)} мм с каждой стороны</p>
            <p className="my-2 text-sm tabular-nums">({format(a * 10)} − {format(b * 10)}) ÷ 2 = {format((a - b) * 5)} мм</p>
          </div>
          <p className={note + ' col-span-full'}>Вид сверху. Светлая полоса — место для мусса, тёмная середина — вставка. Расчёт верен при точной центровке.</p>
        </div> : <p>{error}</p>}
      </div>
      <button type="reset" className={reset} disabled={!ready}>Вернуть пример</button>
    </form>
  )
}

export default function LessonPractice({ kind }: { kind: Lesson }) {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return (
    <details className="group mx-auto mb-8 max-w-3xl rounded-xl border border-amber-800/35 bg-amber-50/60 text-stone-900 dark:border-amber-300/25 dark:bg-amber-100/[.035] dark:text-stone-100" data-practice={kind}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-4 focus-visible:outline-2 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-xs font-medium uppercase tracking-[.14em] text-amber-900 dark:text-amber-200">Практикум</span>
          <span className="mt-1 block font-serif text-2xl font-semibold leading-tight">{kind === 'ganache' ? 'Ганаш на вашу порцию' : 'Сколько места оставить для мусса'}</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 9 7 7 7-7" /></svg>
      </summary>
      <div className="border-t border-amber-900/20 px-4 pt-5 pb-2 font-sans text-sm dark:border-amber-100/20 sm:px-6">
        {!ready && <p className={note + ' mb-3'}>Показан пример. Для изменения значений включите JavaScript.</p>}
        {kind === 'ganache' ? <Ganache ready={ready} /> : <Insert ready={ready} />}
      </div>
    </details>
  )
}
