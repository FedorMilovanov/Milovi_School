import { useState } from 'react'
import type { RecipeData } from '../data/types'

/** One ordered list for readers and Recipe JSON-LD. Native checkboxes and reset work before hydration. */
export function RecipeIngredients({ recipe }: { recipe: RecipeData }) {
  const { ingredients, ingredientSections: sections } = recipe
  const [checked, setChecked] = useState<number | null>(null)
  const groups = sections ?? [{ start: 0, title: '' }]
  return (
    <form
      aria-label="Ингредиенты"
      autoComplete="off"
      className="min-w-0"
      onChange={event => setChecked(event.currentTarget.querySelectorAll('input:checked').length)}
      onReset={() => setChecked(0)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-amber-800/20 dark:border-amber-200/20">
        <p className="font-serif text-xl font-semibold">Ингредиенты</p>
        <button type="reset" className="min-h-11 text-sm text-amber-900 underline underline-offset-4 focus-visible:outline-2 dark:text-amber-200 print:hidden">
          Снять отметки
        </button>
      </div>
      <p className="pt-2 text-sm text-stone-600 dark:text-stone-300 print:hidden">
        {checked === null && <span>Отмечайте продукты по мере подготовки.</span>}
        <span role="status">{checked !== null && `Отмерено ${checked} из ${ingredients.length}`}</span>
      </p>
      {groups.map(({ start, title }, group) => (
        <fieldset key={start} className="mt-3 min-w-0">
          <legend className={title ? 'font-serif text-lg font-semibold text-amber-900 dark:text-amber-200' : 'sr-only'}>
            {title || 'Продукты'}
          </legend>
          <ul className="divide-y divide-stone-900/10 dark:divide-white/10">
            {ingredients.slice(start, groups[group + 1]?.start).map((ingredient, i) => (
              <li key={start + i}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-base leading-6 text-stone-800 dark:text-stone-200">
                  <input type="checkbox" className="peer size-5 shrink-0 cursor-pointer accent-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 dark:accent-amber-300" />
                  <span className="min-w-0 break-words peer-checked:text-stone-600 peer-checked:line-through dark:peer-checked:text-stone-400 print:no-underline">{ingredient}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
    </form>
  )
}
