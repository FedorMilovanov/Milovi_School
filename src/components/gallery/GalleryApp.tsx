import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from '../Header'
import Footer from '../Footer'
import ErrorBoundary from '../ErrorBoundary'
import Cursor from '../Cursor'
import type { ArticleClientMeta } from '../../data/types'
import { categories } from '../../data/categories'
import { fallbackImageFor } from '../../assets/images'
import { applyImageFallback, CARD_SIZES, recoverFailedImage, variantSrcSet, variantUrl } from '../../utils/imageVariants'
import LuxuryText from '../LuxuryText'
import { navigateTo } from '../../utils/navigation'
import { safeSetItem } from '../../utils/storage'

const CommandPalette = lazy(() => import('../CommandPalette'))

// One vector definition for all cards and the expanded preview. Do not use
// display:none on the SVG source: the local <use> instances need its paint servers.
function GalleryReadArtwork() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute pointer-events-none">
      <defs>
                          <linearGradient id="gallery-bow-satin" x1="0%" y1="0%" x2="75%" y2="100%">
                            <stop stopColor="#f3d9b6" />
                            <stop offset=".24" stopColor="#d4aa7b" />
                            <stop offset=".48" stopColor="#9c673e" />
                            <stop offset=".75" stopColor="#e1bd8f" />
                            <stop offset="1" stopColor="#b78250" />
                          </linearGradient>
                          <linearGradient id="gallery-bow-fold" x1="0%" y1="0%" x2="100%" y2="90%">
                            <stop stopColor="#83502e" />
                            <stop offset=".46" stopColor="#d8af80" />
                            <stop offset="1" stopColor="#a56d40" />
                          </linearGradient>
                          <linearGradient id="gallery-bow-knot" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop stopColor="#ac7646" />
                            <stop offset=".48" stopColor="#efd0a5" />
                            <stop offset="1" stopColor="#986139" />
                          </linearGradient>
                        </defs>
      <symbol id="gallery-satin-bow" viewBox="0 0 56 40">
                        <g stroke="#97663e" strokeWidth=".45" strokeLinejoin="round">
                          <path fill="url(#gallery-bow-fold)" d="M24 18C23 25 16 31 12 38L21 34 24 38C27 30 29 24 29 20Z M29 18C34 24 39 31 45 37L35 33 32 38C30 30 27 25 26 20Z" />
                          <path fill="url(#gallery-bow-satin)" d="M26 16C19 12 11 2 5 4 1 5 1 14 3 19 6 26 16 25 26 21Z M30 16C37 10 46 2 51 4 55 6 55 14 53 19 50 26 40 25 30 21Z" />
                          <path fill="url(#gallery-bow-fold)" d="M4 19C9 15 19 17 26 19 18 24 10 25 4 19Z M52 19C47 15 37 17 30 19 38 24 46 25 52 19Z" />
                          <path fill="url(#gallery-bow-knot)" d="M24 14Q28 12 32 14L33 22Q28 25 23 22Z" />
                        </g>
                        <path d="M5 7Q14 8 24 16M51 7Q42 8 32 16M25 15Q28 14 31 15M25 17 24.7 21" fill="none" stroke="#fff0d4" strokeWidth=".65" opacity=".8" />
                      
      </symbol>
    </svg>
  )
}

function GallerySatinBow({ className }: { className: string }) {
  return <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 56 40"><use href="#gallery-satin-bow" /></svg>
}

function GalleryReadHat() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="gallery-preview-read-hat"><path d="M6 14.5C3.5 14 2 12 2 9.5a5 5 0 0 1 6.1-4.9C9 2.9 10.4 2 12 2s3 .9 3.9 2.6A5 5 0 0 1 22 9.5c0 2.5-1.5 4.5-4 5V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM6 17h12M9.5 12.5v4.5m5-4.5v4.5" /></svg>
}

const INITIAL_HOVER_DELAY = 320
const SWITCH_HOVER_DELAY = 120
const LEAVE_CLOSE_DELAY = 260
const SCROLL_CLOSE_DISTANCE = 24
const PREVIEW_MEDIA_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 1024px)'

type PreviewDock = 'left' | 'right'

type PreviewAnchor = HTMLElement | null

const wrapIndex = (value: number, length: number) => {
  if (length <= 0) return null
  return ((value % length) + length) % length
}

const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export default function GalleryApp({ articles }: { articles: ArticleClientMeta[] }) {
  // Dark is the brand default and must match the server render. The mounted
  // effect then synchronises with the class set by BaseLayout before paint.
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [commandOpen, setCommandOpen] = useState(false)
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const [previewDock, setPreviewDock] = useState<PreviewDock>('right')
  const [canUsePreview, setCanUsePreview] = useState(false)

  const previewIndexRef = useRef<number | null>(null)
  const hoverTimerRef = useRef<number | null>(null)
  const hoverTimerIndexRef = useRef<number | null>(null)
  const leaveTimerRef = useRef<number | null>(null)
  const activeCardRef = useRef<number | null>(null)
  const suppressedCardRef = useRef<number | null>(null)
  const previewHoveredRef = useRef(false)
  const previewOpenedScrollYRef = useRef(0)
  const previewShellRef = useRef<HTMLElement | null>(null)
  const previewBodyRef = useRef<HTMLDivElement | null>(null)

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>()
    categories.forEach((category) => map.set(category.id, category.name))
    return map
  }, [])

  const previewArticle = previewIndex === null ? null : articles[previewIndex] ?? null
  const previewImage = previewArticle ? previewArticle.image || fallbackImageFor(previewArticle.category) : ''
  const previewCategory = previewArticle ? categoryNameById.get(previewArticle.category) ?? previewArticle.category : ''

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    hoverTimerIndexRef.current = null
  }, [])

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current)
      leaveTimerRef.current = null
    }
  }, [])

  const clearPreviewTimers = useCallback(() => {
    clearHoverTimer()
    clearLeaveTimer()
  }, [clearHoverTimer, clearLeaveTimer])

  const closePreview = useCallback((suppressCurrentCard = false) => {
    clearPreviewTimers()

    if (suppressCurrentCard) {
      suppressedCardRef.current = activeCardRef.current ?? previewIndexRef.current
    }

    activeCardRef.current = null
    previewHoveredRef.current = false
    previewIndexRef.current = null
    setPreviewIndex(null)
  }, [clearPreviewTimers])

  const openPreview = useCallback((index: number, anchor: PreviewAnchor = null) => {
    if (!canUsePreview || !articles[index]) return

    clearPreviewTimers()
    previewOpenedScrollYRef.current = window.scrollY

    // Direct hover chooses the side opposite the card. Navigation inside an
    // already-open panel intentionally keeps the current dock stable.
    if (anchor) {
      const rect = anchor.getBoundingClientRect()
      const cardCenter = rect.left + rect.width / 2
      setPreviewDock(cardCenter < window.innerWidth / 2 ? 'right' : 'left')
    }

    previewIndexRef.current = index
    setPreviewIndex(index)
  }, [articles, canUsePreview, clearPreviewTimers])

  const schedulePreview = useCallback((index: number, anchor: PreviewAnchor) => {
    if (!canUsePreview || !articles[index]) return
    if (suppressedCardRef.current === index) return

    activeCardRef.current = index
    clearLeaveTimer()

    if (previewIndexRef.current === index || hoverTimerIndexRef.current === index) return

    clearHoverTimer()
    hoverTimerIndexRef.current = index
    const delay = previewIndexRef.current === null ? INITIAL_HOVER_DELAY : SWITCH_HOVER_DELAY

    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null
      hoverTimerIndexRef.current = null
      if (activeCardRef.current !== index || suppressedCardRef.current === index) return
      openPreview(index, anchor)
    }, delay)
  }, [articles, canUsePreview, clearHoverTimer, clearLeaveTimer, openPreview])

  const scheduleClosePreview = useCallback(() => {
    clearLeaveTimer()
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null
      if (activeCardRef.current === null && !previewHoveredRef.current) {
        closePreview(false)
      }
    }, LEAVE_CLOSE_DELAY)
  }, [clearLeaveTimer, closePreview])

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')

    const mediaQuery = window.matchMedia(PREVIEW_MEDIA_QUERY)
    setCanUsePreview(mediaQuery.matches)

    const handleChange = (event: MediaQueryListEvent) => setCanUsePreview(event.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    previewIndexRef.current = previewIndex
    if (previewBodyRef.current) previewBodyRef.current.scrollTop = 0
  }, [previewIndex])

  useEffect(() => {
    if (canUsePreview) return
    suppressedCardRef.current = null
    closePreview(false)
  }, [canUsePreview, closePreview])

  useEffect(() => {
    const releaseSuppressionOutsideCard = (event: PointerEvent) => {
      const suppressedIndex = suppressedCardRef.current
      if (suppressedIndex === null || event.pointerType !== 'mouse') return

      const target = event.target
      const card = target instanceof Element ? target.closest('[data-gallery-index]') : null
      const targetIndex = card instanceof HTMLElement ? Number(card.dataset.galleryIndex) : null

      if (targetIndex !== suppressedIndex) {
        suppressedCardRef.current = null
      }
    }

    document.addEventListener('pointermove', releaseSuppressionOutsideCard, { passive: true })
    return () => document.removeEventListener('pointermove', releaseSuppressionOutsideCard)
  }, [])

  useEffect(() => {
    if (previewIndex === null) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreview(true)
        return
      }
      if (isEditableTarget(event.target)) return

      const current = previewIndexRef.current
      if (current === null) return

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const direction = event.key === 'ArrowRight' ? 1 : -1
        const next = wrapIndex(current + direction, articles.length)
        if (next !== null) {
          event.preventDefault()
          openPreview(next)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [articles.length, closePreview, openPreview, previewIndex])

  useEffect(() => {
    if (previewIndex === null) return

    const handleScroll = () => {
      if (Math.abs(window.scrollY - previewOpenedScrollYRef.current) >= SCROLL_CLOSE_DISTANCE) {
        closePreview(true)
      }
    }
    const handleWindowBlur = () => closePreview(true)
    const handleVisibilityChange = () => {
      if (document.hidden) closePreview(true)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('blur', handleWindowBlur)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('blur', handleWindowBlur)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [closePreview, previewIndex])

  useEffect(() => {
    if (previewIndex === null) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (previewShellRef.current?.contains(target)) return
      if (target.closest('[data-gallery-index]')) return
      closePreview(true)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [closePreview, previewIndex])

  useEffect(() => () => clearPreviewTimers(), [clearPreviewTimers])

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => {
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark'
      document.documentElement.style.colorScheme = nextTheme
      document.documentElement.classList.toggle('dark', nextTheme === 'dark')
      safeSetItem('theme', nextTheme)
      document.getElementById('theme-color-meta')?.setAttribute(
        'content',
        nextTheme === 'dark' ? '#10100f' : '#f5efe5',
      )
      return nextTheme
    })
  }, [])

  const goHome = useCallback(() => {
    void navigateTo('/')
  }, [])

  const goMaterials = useCallback(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('materials')?.scrollIntoView({
      block: 'start',
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [])

  const openArticle = useCallback((article: ArticleClientMeta) => {
    void navigateTo(`/articles/${article.id}/`)
  }, [])

  const goPreview = useCallback((direction: -1 | 1) => {
    const current = previewIndexRef.current
    if (current === null) return
    const next = wrapIndex(current + direction, articles.length)
    if (next !== null) openPreview(next)
  }, [articles.length, openPreview])

  return (
    <div className="min-h-screen bg-[var(--bg-main)] transition-colors dark:bg-stone-950">
      <ErrorBoundary>
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          onGoHome={goHome}
          onGoCategories={() => { void navigateTo('/#categories') }}
          onGoArticles={goMaterials}
          onGoAbout={() => { void navigateTo('/#about') }}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <GalleryReadArtwork />
        <main id="materials" className="gallery-materials bg-[var(--bg-deep)] py-24 transition-colors">
          <div id="main-content" className="mx-auto max-w-[1600px] px-6 lg:px-10">
            <div className="gallery-materials-heading mb-16 flex flex-col items-start gap-6 border-b border-[var(--border)] pb-12">
              <h1 className="section-title-lux font-serif text-[clamp(2.8rem,5.5vw,5rem)] font-semibold leading-[0.92] tracking-[-0.07em] text-[var(--ink)]">
                <LuxuryText tone="section" as="span">Галерея материалов</LuxuryText>
              </h1>
              <p className="gallery-materials-intro max-w-xl font-serif text-lg italic leading-[1.82] text-[var(--ink-50)]">
                Все статьи, рецепты и переводы — в единой визуальной галерее библиотеки.
              </p>
            </div>

            <div className="gallery-materials-grid grid grid-cols-1 gap-[2px] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {articles.map((article, index) => {
                const imgUrl = article.image || fallbackImageFor(article.category)
                const categoryLabel = categoryNameById.get(article.category) ?? article.category

                return (
                  <a
                    key={article.id}
                    data-gallery-index={index}
                    href={`/articles/${article.id}/`}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'mouse' || !canUsePreview) return
                      activeCardRef.current = index
                      clearLeaveTimer()
                    }}
                    onPointerMove={(event) => {
                      if (event.pointerType !== 'mouse' || !canUsePreview) return
                      activeCardRef.current = index
                      schedulePreview(index, event.currentTarget)
                    }}
                    onPointerLeave={() => {
                      if (activeCardRef.current === index) activeCardRef.current = null
                      if (suppressedCardRef.current === index) suppressedCardRef.current = null
                      if (hoverTimerIndexRef.current === index) clearHoverTimer()
                      scheduleClosePreview()
                    }}
                    className="cat-img-card cat-img-card-lux group relative block cursor-pointer overflow-hidden bg-[var(--cream)] text-left transition-colors"
                    aria-describedby={`gallery-card-meta-${article.id}`}
                  >
                    <div
                      className="cat-card-img-wrap-lux relative aspect-[4/5] overflow-hidden"
                      // The blurred placeholder cannot express `srcset`, so it asks for the
                      // smallest derivative instead of pulling the full-size original a
                      // second time.
                      style={{ ['--cat-bg' as string]: `url(${variantUrl(imgUrl) ?? imgUrl})` }}
                    >
                      <img
                        src={imgUrl}
                        srcSet={variantSrcSet(imgUrl)}
                        sizes={CARD_SIZES}
                        alt={article.imageAlt ?? article.title}
                        loading="lazy"
                        decoding="async"
                        className="cat-img cat-card-img-lux h-full w-full object-cover"
                        ref={(element) => recoverFailedImage(element, fallbackImageFor(article.category))}
                        onError={(event) => applyImageFallback(event.currentTarget, fallbackImageFor(article.category))}
                      />
                      <div className="cat-overlay-lux absolute inset-0 z-[2]" />

                      <div className="cat-card-body-lux absolute inset-x-0 bottom-0 z-[5] p-6">
                        <span className="gallery-card-category mb-3.5 inline-block px-2.5 py-1">
                          {categoryLabel}
                        </span>
                        <span className="cat-card-name-lux block font-serif text-[1.4rem] font-semibold leading-tight tracking-[-0.03em] text-white">
                          {article.title}
                        </span>
                        <div id={`gallery-card-meta-${article.id}`} className="gallery-card-footer mt-4 flex items-center justify-between border-t border-[rgba(255,255,255,0.1)] pt-3">
                          <span className="gallery-card-meta">
                            {article.readTime} мин чтения
                          </span>
                          <span aria-hidden="true" className="gallery-card-arrow flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[rgba(255,255,255,0.2)] transition-all duration-300 group-hover:border-[var(--gold-pale)] group-hover:bg-[var(--gold-pale)]">
                            <svg className="h-2.5 w-2.5 stroke-white transition-[stroke] duration-300 group-hover:stroke-[var(--ink)]" fill="none" viewBox="0 0 24 24" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                          </span>
                          <span aria-hidden="true" className="gallery-card-cta">
                            <GalleryReadHat />
                            <span>Читать материал</span>
                            <GallerySatinBow className="gallery-card-bow" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </a>
                )
              })}
            </div>
          </div>
        </main>

        {previewArticle && canUsePreview && (
          <aside
            id="gallery-preview"
            ref={previewShellRef}
            data-dock={previewDock}
            role="region"
            aria-labelledby={`gallery-preview-title-${previewArticle.id}`}
            className={`gallery-preview-shell fixed bottom-5 z-50 hidden w-[min(calc(100vw-2rem),900px)] md:block ${previewDock === 'right' ? 'right-4' : 'left-4'}`}
            onPointerEnter={() => {
              previewHoveredRef.current = true
              clearLeaveTimer()
            }}
            onPointerLeave={() => {
              previewHoveredRef.current = false
              scheduleClosePreview()
            }}
          >
            <div className="gallery-preview-aura" aria-hidden="true" />
            <div className="gallery-preview-card border border-amber-100/20 bg-[rgba(16,14,12,0.88)] shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop-blur-2xl dark:bg-[rgba(10,9,8,0.9)]">
              <div className="gallery-preview-layout grid min-h-[360px] lg:grid-cols-[1fr_1fr]">
                <div className="gallery-preview-image-wrap relative overflow-hidden bg-stone-950">
                  <img
                    key={previewArticle.id}
                    src={previewImage}
                    srcSet={variantSrcSet(previewImage)}
                    sizes="450px"
                    alt={previewArticle.imageAlt ?? previewArticle.title}
                    className="gallery-preview-image h-[360px] w-full object-cover lg:h-[430px]"
                    loading="eager"
                    decoding="async"
                    ref={(element) => recoverFailedImage(element, fallbackImageFor(previewArticle.category))}
                    onError={(event) => applyImageFallback(event.currentTarget, fallbackImageFor(previewArticle.category))}
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_18%_14%,rgba(255,236,200,0.22),transparent_28%),linear-gradient(180deg,rgba(0,0,0,0.02),rgba(0,0,0,0.55))]" />
                  <div className="gallery-preview-counter absolute left-6 top-6 px-3 py-2">
                    {`${(previewIndex ?? 0) + 1}`.padStart(2, '0')} / {articles.length}
                  </div>
                </div>

                <div className="gallery-preview-content relative flex min-h-0 min-w-0 flex-col p-5 text-amber-50">
                  <div className="gallery-preview-header flex shrink-0 items-center justify-between gap-3">
                    <p className="gallery-preview-meta min-w-0">
                      {previewCategory} · {previewArticle.readTime} мин чтения
                    </p>
                    <button
                      type="button"
                      onClick={() => closePreview(true)}
                      className="gallery-preview-nav shrink-0"
                      aria-label="Свернуть предпросмотр"
                    >
                      Свернуть
                    </button>
                  </div>

                  <div ref={previewBodyRef} className="gallery-preview-body mt-2" tabIndex={0} role="region" aria-label="Описание материала">
                    <h2 id={`gallery-preview-title-${previewArticle.id}`} className="gallery-preview-title font-serif font-semibold leading-[1.05] tracking-[-0.045em] text-white">
                      {previewArticle.title}
                    </h2>
                    <p className="gallery-preview-excerpt mt-2 max-w-xl font-serif italic text-stone-300">
                      {previewArticle.excerpt}
                    </p>
                    {previewArticle.tags.length > 0 && (
                      <div className="gallery-preview-tags mt-2 flex flex-wrap gap-[5px]">
                        {previewArticle.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="gallery-preview-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="gallery-preview-actions mt-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-amber-100/10 pt-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => goPreview(-1)}
                        className="gallery-preview-nav"
                        aria-label="Предыдущий материал"
                      >
                        <svg aria-hidden="true" viewBox="0 0 20 20" className="gallery-preview-chevron"><path d="m12 4-6 6 6 6" /></svg>
                        Пред.
                      </button>
                      <button
                        type="button"
                        onClick={() => goPreview(1)}
                        className="gallery-preview-nav"
                        aria-label="Следующий материал"
                      >
                        След.
                        <svg aria-hidden="true" viewBox="0 0 20 20" className="gallery-preview-chevron"><path d="m8 4 6 6-6 6" /></svg>
                      </button>
                    </div>
                    <div className="gallery-preview-read-wrap">
                      <a
                        href={`/articles/${previewArticle.id}/`}
                        className="gallery-preview-read"
                      >
                        <GalleryReadHat />
                        <span>Читать материал</span>
                        <svg aria-hidden="true" viewBox="0 0 20 20" className="gallery-preview-read-arrow"><path d="M3 10h13m-5-5 5 5-5 5" /></svg>
                      </a>
                      <GallerySatinBow className="gallery-preview-bow" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        )}

        <Footer />
        {commandOpen && (
          <Suspense fallback={null}>
            <CommandPalette open={commandOpen} articles={articles} onClose={() => setCommandOpen(false)} onOpenArticle={openArticle} />
          </Suspense>
        )}
        <Cursor theme={theme} />
      </ErrorBoundary>
    </div>
  )
}
