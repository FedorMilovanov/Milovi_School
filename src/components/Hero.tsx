import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { defaultFallback } from '../assets/images'
import { applyImageFallback, variantSrcSet } from '../utils/imageVariants'
import { pluralRu, MATERIAL } from '../utils/plural'
import LuxuryText from './LuxuryText'

/**
 * Above-the-fold entrance. Previously each block used framer-motion
 * `initial={{opacity:0}}`, which writes `style="opacity:0"` into the static
 * HTML — the headline was invisible without JS and could only paint after
 * hydration. The motion now lives in CSS (`html.js .enter-up`), so the document
 * paints the text immediately and the animation stays optional.
 */
// Full-bleed hero: 1296x864 WebP (66 770 B) instead of the bundled 139 046 B JPEG,
// served through 480/960 derivatives so a phone does not download the desktop frame.
const HERO_IMAGE = '/images/hero-chef.webp'
// The master is 1296 px wide, so the source itself is the widest honest candidate:
// without it the desktop hero (1440 px box) would fall back to the 960 derivative.
const HERO_SRC_SET = [variantSrcSet(HERO_IMAGE), `${HERO_IMAGE} 1296w`].filter(Boolean).join(', ')

const enterStyle = (delay: string, shift: string): CSSProperties => ({
  '--enter-delay': delay,
  '--enter-shift': shift,
} as CSSProperties)

interface HeroProps {
  totalArticles: number
  onSelectCategory?: (id: string) => void
}

// F-11: Structured chef names with their category IDs for clickable marquee
const MARQUEE_CHEFS = [
  { name: 'Пьер Эрме', id: 'pierre-herme' },
  { name: 'Седрик Гроле', id: 'cedric-grolet' },
  { name: 'Филипп Контисини', id: 'philippe-conticini' },
  { name: 'Янн Куврер', id: 'yann-couvreur' },
  { name: 'Кристоф Мишалак', id: 'christophe-michalak' },
  { name: 'Нина Метайе', id: 'nina-metayer' },
  { name: 'Доминик Ансель', id: 'dominique-ansel' },
  { name: 'Франсуа Перре', id: 'francois-perret' },
  { name: 'Клер Эйцлер', id: 'claire-heitzler' },
  { name: 'Сириль Линьяк', id: 'cyril-lignac' },
  { name: 'Жак Жени', id: 'jacques-genin' },
  { name: 'Кристоф Фельдер', id: 'christophe-felder' },
  { name: 'Николя Пасьелло', id: 'nicolas-paciello' },
  { name: 'Меркотт', id: 'mercotte' },
]

export default function Hero({ totalArticles, onSelectCategory }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })
  const [mobile, setMobile] = useState(false)
  const yParallax = useTransform(scrollYProgress, [0, 1], ['0%', shouldReduce ? '0%' : '28%'])

  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 768)
    check() // Sync initial value — without this mobile stays false until first resize
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <section id="hero" ref={containerRef} className="relative overflow-hidden">
      <div className="absolute inset-0">
        {mobile ? (
          <motion.img
            src={HERO_IMAGE}
            srcSet={HERO_SRC_SET}
            sizes="100vw"
            alt="Французская кондитерская"
            className="h-full w-full object-cover"
            initial={shouldReduce ? false : { scale: 1.08, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={shouldReduce ? { duration: 0 } : { duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            ref={(element) => { if (element?.complete && element.naturalWidth === 0) applyImageFallback(element, defaultFallback) }}
            onError={(event) => applyImageFallback(event.currentTarget, defaultFallback)}
          />
        ) : (
          <motion.img
            src={HERO_IMAGE}
            srcSet={HERO_SRC_SET}
            sizes="100vw"
            alt="Французская кондитерская"
            className="h-full w-full object-cover"
            style={{ y: yParallax }}
            initial={shouldReduce ? false : { scale: 1.08, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={shouldReduce ? { duration: 0 } : { duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            ref={(element) => { if (element?.complete && element.naturalWidth === 0) applyImageFallback(element, defaultFallback) }}
            onError={(event) => applyImageFallback(event.currentTarget, defaultFallback)}
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,10,9,0.85),rgba(12,10,9,0.50)_48%,rgba(12,10,9,0.08))]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--bg-main)] to-transparent" />
      </div>

      <div className="hero-composition relative mx-auto flex min-h-[88svh] max-w-7xl items-end px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-4xl hero-text text-white">
          <p
            className="hero-kicker enter-up mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-200/85 sm:text-xs"
            style={enterStyle('0.15s', '16px')}
          >
            Patisserie Russe · Образовательный проект{' '}
            <a
              href="https://milovicake.ru"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 underline-offset-2 hover:underline"
            >
              Milovi Cake
            </a>
          </p>

          <h1
            className="enter-up hero-h1-lux max-w-4xl font-serif text-[clamp(3.25rem,12vw,9rem)] font-semibold leading-[1.02] tracking-[-0.08em]"
            style={enterStyle('0.22s', '24px')}
          >
            {/* Hero h1 — две строки. Курсор покрасит каждую букву по палитре
                (см. Cursor.tsx). "Французская" — ваниль→золото (tone=title).
                "Pâtisserie" — синий→ярко-синий (tone=platinum, как в drop). */}
            <LuxuryText tone="hero-title" as="span" className="hero-line-1">Французская</LuxuryText>
            <LuxuryText tone="hero-plat" as="em" className="hero-line-2">Pâtisserie</LuxuryText>
          </h1>

          <div
            className="hero-intro enter-up mt-8 max-w-2xl border-l border-amber-100/40 pl-6"
            style={enterStyle('0.4s', '18px')}
          >
            <p className="text-lg leading-8 text-stone-100 sm:text-xl sm:leading-9">
              Бесплатная библиотека о французской кондитерской школе на русском языке. Техники, рецепты и разборы от ведущих мировых шефов — без пафоса, с практическим упором.
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.28em] text-amber-200/80">
              {totalArticles}&thinsp;{pluralRu(totalArticles, MATERIAL)} · техники, рецепты, биографии · источники указаны
            </p>
          </div>

          <div
            className="hero-actions enter-up mt-10 flex flex-wrap gap-4"
            style={enterStyle('0.56s', '16px')}
          >
            <a
              href="#archive"
              className="inline-flex items-center justify-center border border-amber-100 bg-amber-100 px-6 py-4 text-[11px] font-mono uppercase tracking-[0.22em] text-stone-950 transition hover:bg-white"
            >
              Открыть архив
            </a>
            <a
              href="https://milovicake.ru"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border border-white/30 px-6 py-4 text-[11px] font-mono uppercase tracking-[0.22em] text-white transition hover:border-amber-100 hover:text-amber-100"
            >
              Milovi Cake →
            </a>
          </div>
        </div>
      </div>

      {/* Marquee strip — F-11: chef names are now clickable buttons */}
      <div className="relative bg-stone-950/80 backdrop-blur-sm">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-700/40 to-transparent" />
        <div className="overflow-hidden py-3">
          <div className="animate-marquee flex whitespace-nowrap">
            {/* Two copies are sufficient for a seamless marquee loop:
                CSS keyframe shifts the strip by translateX(-50%), so after
                animation the second copy lands where the first started.
                Previously had four copies (~48 DOM nodes for nothing). */}
            {Array.from({ length: 2 }).map((_, i) => (
              <span key={i} className="mx-8 inline-flex items-center gap-0 font-mono text-[10px] uppercase tracking-[0.4em]" aria-hidden={i === 1 ? "true" : undefined}>
                {MARQUEE_CHEFS.map((chef, j) => (
                  <span key={chef.id}>
                    {onSelectCategory ? (
                      <button
                        type="button"
                        onClick={() => onSelectCategory(chef.id)}
                        tabIndex={i === 1 ? -1 : undefined}
                        className="text-stone-500 transition-colors hover:text-amber-400 cursor-pointer"
                        title={`Перейти к материалам — ${chef.name}`}
                      >
                        {chef.name}
                      </button>
                    ) : (
                      <span className="text-stone-500">{chef.name}</span>
                    )}
                    {j < MARQUEE_CHEFS.length - 1 && (
                      <span className="text-stone-700 mx-3">·</span>
                    )}
                  </span>
                ))}
                <span className="text-stone-700 mx-3">·&nbsp;</span>
              </span>
            ))}
          </div>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-700/40 to-transparent" />
      </div>
    </section>
  )
}
