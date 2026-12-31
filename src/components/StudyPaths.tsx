import type { ArticleClientMeta } from '../data/types'
import { studyPaths } from '../data/studyPaths'
import { variantSrcSet, recoverFailedImage, applyImageFallback } from '../utils/imageVariants'

/** One shared outline for the home syllabus and the reader's current step. */
export function StudyPaths({ articles }: { articles: readonly ArticleClientMeta[] }) {
  const index = new Map(articles.map(item => [item.id, item]))
  return (
    <section id="study" aria-labelledby="study-title" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <h2 id="study-title" className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          С чего начать
        </h2>
        <p className="text-sm leading-6 text-stone-600 dark:text-stone-300">Выберите тему и пройдите четыре шага в удобном темпе.</p>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
        {studyPaths.map(path => {
          const cover = index.get(path.cover)
          if (!cover || path.steps.some(([id]) => !index.has(id))) {
            throw new Error('Missing study material for ' + path.title)
          }
          return (
            <section key={path.cover} aria-label={path.title} className="flex min-w-0 flex-col">
              <img src={cover.image} srcSet={variantSrcSet(cover.image)} sizes="(min-width:1280px) 286px, (min-width:640px) 46vw, 92vw"
                className="mb-5 aspect-[2/1] w-full object-cover" alt={cover.imageAlt ?? cover.title} loading="lazy" decoding="async"
                ref={node => recoverFailedImage(node)} onError={e => applyImageFallback(e.currentTarget)} />
              <h3 className="font-serif text-2xl font-semibold tracking-tight">{path.title}</h3>
              <p className="mb-4 mt-2 grow text-sm leading-6 text-stone-600 dark:text-stone-300">{path.question}</p>
              <StudySteps path={path} />
            </section>
          )
        })}
      </div>
    </section>
  )
}

type Path = typeof studyPaths[number]

function StudySteps({ path, current }: { path: Path; current?: string }) {
  return (
    <ol className={current ? 'grid gap-x-6 sm:grid-cols-2 xl:grid-cols-4' : ''}>
      {path.steps.map(([id, label], i) => {
        const selected = id === current
        const caption = <><span aria-hidden="true" className="font-mono text-xs text-amber-800 dark:text-amber-300">0{i + 1}</span>{label}</>
        const row = 'flex min-h-12 items-center gap-3 py-2 text-sm leading-5'
        return (
          <li key={id} className="border-t border-[var(--border-subtle)]">
            {selected ? (
              <span aria-current="step" className={row + ' font-semibold text-amber-900 dark:text-amber-200'}>{caption}</span>
            ) : (
              <a href={'/articles/' + id + '/'} className={row + ' underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2'}>
                {caption}
                <span aria-hidden="true" className="ml-auto">→</span>
              </a>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function StudyProgress({ id }: { id: string }) {
  const path = studyPaths.find(p => p.steps.some(([step]) => step === id))
  if (!path) return null
  const position = path.steps.findIndex(([step]) => step === id) + 1
  return (
    <nav aria-label="Учебный маршрут" className="mx-auto my-8 max-w-6xl border-y border-amber-900/20 bg-amber-900/[0.04] px-4 dark:border-amber-200/20 dark:bg-amber-200/[0.04] sm:px-6">
      <details>
        <summary className="cursor-pointer py-4 text-base font-semibold leading-6 marker:text-amber-700 dark:marker:text-amber-300">
          {path.title} <span className="ml-1 whitespace-nowrap text-sm font-normal text-stone-600 dark:text-stone-300">· шаг {position} из {path.steps.length}</span>
        </summary>
        <StudySteps path={path} current={id} />
        <a href="/#study" className="inline-flex min-h-11 items-center text-sm text-amber-900 underline underline-offset-4 dark:text-amber-200">Все учебные маршруты</a>
      </details>
    </nav>
  )
}
