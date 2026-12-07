import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useModalFocus } from '../hooks/useModalFocus'

type Theme = 'light' | 'dark'

const mobileDestinations = [
  { href: '/', label: 'Главная' },
  { href: '/#categories', label: 'Архив' },
  { href: '/materials/', label: 'Галерея' },
  { href: '/history/', label: 'История' },
  { href: '/#about', label: 'О проекте' },
] as const

function currentMenuDestination(): string {
  const { pathname, hash } = window.location
  if (pathname === '/') {
    if (hash === '#categories' || hash === '#archive') return '/#categories'
    if (hash === '#about') return '/#about'
  }
  if (pathname === '/about/') return '/#about'
  return pathname
}

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
  onGoHome: () => void
  onGoCategories: () => void
  onGoArticles: () => void
  onGoAbout: () => void
  onOpenCommand: () => void
}

export default function Header({ theme, onToggleTheme, onGoHome, onGoCategories, onGoArticles, onGoAbout, onOpenCommand }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileCurrent, setMobileCurrent] = useState('')
  const openMobileMenu = () => {
    setMobileCurrent(currentMenuDestination())
    setMobileMenuOpen(true)
  }
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const shouldReduce = useReducedMotion()

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  // Close compact navigation when viewport becomes desktop-wide.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useModalFocus(mobileMenuRef, mobileMenuOpen)

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      event.stopPropagation()
      setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', onEscape)
    return () => document.removeEventListener('keydown', onEscape)
  }, [mobileMenuOpen])

  return (
    <>
      <header className={`sticky top-0 z-40 border-b transition-all duration-300 ${scrolled ? 'border-[var(--border-subtle)] bg-[var(--bg-overlay-95)] shadow-sm backdrop-blur-xl' : 'border-transparent bg-[var(--bg-overlay-90)] backdrop-blur-md'}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-5 sm:gap-6 sm:px-6 lg:px-8">
          <a href="/" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); onGoHome() }} className="haptic-btn group flex min-w-0 items-center gap-3 text-left">
            {/* 44×44 CSS px logo. The 512×512 PNG master (203 KB) is only needed by the
                manifest and the publisher JSON-LD; a 3 KB WebP is enough here and
                this image is requested on every single page. */}
            <img
              src="/images/logo-128.webp"
              srcSet="/images/logo-64.webp 1x, /images/logo-128.webp 2x"
              alt="Patisserie Russe"
              title="Patisserie Russe"
              width="44"
              height="44"
              className="h-11 w-11 shrink-0 rounded-sm transition group-hover:scale-105"
              loading="eager"
              decoding="async"
            />
            <span className="logo-text-lux min-w-0" title="Pâtisserie Russe">
              {/* Бренд "Pâtisserie Russe": слово "Pâtisserie" — синий italic
                  с blue glow при hover (см. .logo-name-patisserie в global.css).
                  Стиль перенесён из ARENA AI drop 1-в-1. */}
              <span className="block truncate font-serif text-[1.1rem] font-semibold tracking-[-0.04em] sm:text-[1.25rem]">
                <span className="logo-name-patisserie">Pâtisserie</span>{' '}
                <span className="logo-name-russe">Russe</span>
              </span>
              <span className="hidden truncate font-mono text-[9px] uppercase tracking-[0.28em] text-stone-500 min-[420px]:block dark:text-stone-400">French Pastry Archive</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            <a href="/" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); onGoHome() }} className="nav-link-underline font-mono text-[11px] uppercase tracking-[0.22em] text-stone-600 transition hover:text-stone-950 dark:text-stone-400 dark:hover:text-amber-100">Главная</a>
            <a href="/#categories" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); onGoCategories() }} className="nav-link-underline font-mono text-[11px] uppercase tracking-[0.22em] text-stone-600 transition hover:text-stone-950 dark:text-stone-400 dark:hover:text-amber-100">Архив</a>
            <a href="/materials/" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); onGoArticles() }} className="nav-link-underline font-mono text-[11px] uppercase tracking-[0.22em] text-stone-600 transition hover:text-stone-950 dark:text-stone-400 dark:hover:text-amber-100">Галерея</a>
            <a href="/history/" className="nav-link-underline font-mono text-[11px] uppercase tracking-[0.22em] text-stone-600 transition hover:text-stone-950 dark:text-stone-400 dark:hover:text-amber-100">История</a>
            <a href="/#about" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); onGoAbout() }} className="nav-link-underline font-mono text-[11px] uppercase tracking-[0.22em] text-stone-600 transition hover:text-stone-950 dark:text-stone-400 dark:hover:text-amber-100">О проекте</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <motion.button
              type="button"
              onClick={() => { setMobileMenuOpen(false); onOpenCommand() }}
              aria-label="Открыть поиск"
              className="site-header-action inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 border border-[var(--border-subtle)] px-0 text-[11px] font-mono uppercase tracking-[0.22em] text-stone-700 transition hover:border-stone-400 hover:bg-stone-950 hover:text-amber-50 sm:w-auto sm:px-4 dark:text-stone-300 dark:hover:border-stone-500 dark:hover:bg-amber-100 dark:hover:text-stone-950"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden sm:inline">Поиск</span>
              <kbd className="hidden border border-stone-200 px-1 py-0.5 font-mono text-[9px] text-stone-500 dark:border-stone-700 dark:text-stone-400 lg:inline" title="Поиск (Ctrl+K / ⌘K)">⌘K</kbd>
            </motion.button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="site-header-action inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--border-subtle)] text-stone-700 transition hover:border-stone-400 hover:bg-stone-950 hover:text-amber-50 dark:text-stone-300 dark:hover:border-stone-500 dark:hover:bg-amber-100 dark:hover:text-stone-950"
              aria-label={theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
            >
              {theme === 'dark' ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => mobileMenuOpen ? setMobileMenuOpen(false) : openMobileMenu()}
              className="site-header-action flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--border-subtle)] text-stone-700 transition hover:border-stone-400 lg:hidden dark:text-stone-300"
              aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Навигационное меню"
            id="mobile-navigation-menu"
            tabIndex={-1}
            className="mobile-menu-scene fixed inset-0 z-50 lg:hidden"
            initial={shouldReduce ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={shouldReduce ? { duration: 0 } : { duration: 0.2 }}
          >
            <div className="mobile-menu-top">
              <span className="mobile-menu-brand">
                <img src="/images/logo-64.webp" alt="" width="44" height="44" />
                <span><span className="logo-name-patisserie">Pâtisserie</span>{' '}<span className="logo-name-russe">Russe</span></span>
              </span>
              <button type="button" className="site-header-action mobile-menu-close" onClick={() => setMobileMenuOpen(false)} aria-label="Закрыть меню">
                <svg aria-hidden="true" focusable="false" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mobile-menu-content">
              <p className="mobile-menu-kicker">Библиотека · Навигация</p>
              <nav aria-label="Разделы библиотеки" className="mobile-menu-primary">
                {mobileDestinations.map(({ href, label }) => (
                  <a key={href} href={href} aria-current={mobileCurrent === href ? (href.includes('#') ? 'location' : 'page') : undefined}
                    className="mobile-menu-link"
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
                      setMobileMenuOpen(false)
                      // Native links keep new-tab behavior and canonical destinations.
                      // For same-document anchors, restore scrolling before moving.
                      if (window.location.pathname === '/' && href.startsWith('/#')) {
                        event.preventDefault()
                        window.history.pushState(null, '', href)
                        requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(href.slice(2))?.scrollIntoView({ block: 'start', behavior: shouldReduce ? 'auto' : 'smooth' })))
                      }
                    }}
                  >
                    <span>{label}</span>
                    <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </a>
                ))}
              </nav>
              <div className="mobile-menu-utility">
                <a href="/privacy/" aria-current={mobileCurrent === '/privacy/' ? 'page' : undefined} onClick={() => setMobileMenuOpen(false)}>Конфиденциальность <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
