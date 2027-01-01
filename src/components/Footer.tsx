/**
 * Footer — Astro generates this at build time via the `client:load` island
 * boundary, so SSG renders whatever year the build server has, then the
 * useEffect below freshens it on the client. This avoids a hydration
 * mismatch even when the build server's date drifts from the visitor's.
 */
import { useState, useEffect } from 'react'

export default function Footer() {
  // Initial value mirrors what the SSG renderer captured. The effect
  // updates it client-side if the visitor crosses a year boundary
  // between deployment and viewing.
  const [year, setYear] = useState(() => new Date().getFullYear())
  useEffect(() => setYear(new Date().getFullYear()), [])
  return (
    <footer id="about" className="bg-stone-950 text-amber-50">
      {/* Newsletter section removed — was a non-functional "Coming soon" placeholder */}

      {/* Main footer */}
      <div className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-200/70">О проекте</p>
            <h2 className="about-h2 max-w-3xl font-serif text-4xl font-semibold leading-[0.95] tracking-[-0.06em] sm:text-6xl">
              {/* about-h2 — взаимодействует с курсором (см. Cursor.tsx).
                  pâtisserie выделено в <em> чтобы получить синий glow,
                  как в ARENA AI drop. */}
              Французская <em className="italic">pâtisserie</em><br />на русском языке
            </h2>
          </div>
          <div className="space-y-6 text-stone-300">
            <p className="text-lg leading-8">
              Milovi School — образовательный проект Milovi Cake. Учебные материалы не являются меню кондитерской.
              Библиотеку создал и редактирует Фёдор Милованов с применением генеративных нейросетей.
            </p>
            <div className="border-l border-amber-100/30 pl-5">
              <p className="font-serif text-2xl font-semibold text-amber-100">Кондитерская Milovi Cake</p>
              <p className="mt-2 text-sm leading-6 text-stone-300">
                Ассортимент кондитерской в Санкт-Петербурге указан на её собственном сайте.
              </p>
              <div className="mt-2 flex flex-wrap gap-x-6 text-sm text-amber-200">
                <a href="https://milovicake.ru/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-amber-100">Сайт Milovi Cake</a>
                <a href="https://milovicake.ru/dostavka-i-oplata/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-amber-100">Доставка и оплата</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar: one semantic footer with both project and trust navigation. */}
      <div className="border-t border-amber-100/10 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-stone-400">
            <span className="logo-name-patisserie">Pâtisserie</span> Russe · French Pastry Archive · {year}
          </p>
          <nav aria-label="Навигация по проекту" className="flex flex-wrap gap-x-6 gap-y-3 font-mono text-[10px] uppercase tracking-[0.22em] text-stone-400">
            <a href="/canon/" className="transition text-amber-200/80 hover:text-amber-100">Le Canon Sucré</a>
            <a href="/history/" className="transition hover:text-amber-200">История</a>
            <a href="/materials/" className="transition hover:text-amber-200">Галерея</a>
            <a href="/about/" className="transition hover:text-amber-200">О проекте</a>
            <a href="/methodology/" className="transition hover:text-amber-200">Методология</a>
            <a href="/#study" className="transition hover:text-amber-200">Учебные маршруты</a>
          </nav>
        </div>
        <nav aria-label="Редакционные и правовые документы" className="mx-auto mt-5 flex max-w-7xl flex-wrap gap-x-6 gap-y-3 border-t border-amber-100/10 pt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">
          <a href="/editorial-policy/" className="transition hover:text-amber-200">Редакционная политика</a>
          <a href="/sources/" className="transition hover:text-amber-200">Источники</a>
          <a href="/corrections/" className="transition hover:text-amber-200">Исправления</a>
          <a href="/privacy/" className="transition hover:text-amber-200">Конфиденциальность</a>
        </nav>
      </div>
    </footer>
  )
}
