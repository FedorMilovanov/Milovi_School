/**
 * HomeApp — React client island for the home page.
 */
import { lazy, Suspense, useState, useCallback, useEffect, useMemo, useRef } from 'react'
import Fuse, { type FuseResultMatch } from 'fuse.js'
import { safeSetItem } from '../utils/storage'
import Header from './Header'
import Hero from './Hero'
import StatsBar from './StatsBar'
import DashboardBento from './DashboardBento'
import MainCategories from './MainCategories'
import CanonGateway from './CanonGateway'
import Categories from './Categories'
import ArticlesGrid from './ArticlesGrid'
import Footer from './Footer'
import ErrorBoundary from './ErrorBoundary'
import ContinueReading from './ContinueReading'
import LatestMaterials from './LatestMaterials'
import MobileBottomBar from './MobileBottomBar'
import UpdateNotification from './UpdateNotification'
import ToastContainer from './Toast'
import ScrollProgress from './ScrollProgress'
import ScrollToTop from './ScrollToTop'
import Cursor from './Cursor'
import { useChromeVisible } from '../hooks/useScrollDirection'
import { type ArticleClientMeta } from '../data/types'
import { categories, NON_CHEF_CATEGORY_IDS } from '../data/categories'
import { ARTICLE_FUSE_OPTIONS } from '../utils/search'
import { navigateTo } from '../utils/navigation'

const CHEF_IDS = new Set(
  categories.filter(c => !NON_CHEF_CATEGORY_IDS.has(c.id)).map(c => c.id),
)

const CommandPalette = lazy(() => import('./CommandPalette'))

const THEME_LIGHT = '#f5efe5'
const THEME_DARK = '#10100f'

interface HomeAppProps {
  articles: ArticleClientMeta[]
}

export default function HomeApp({ articles }: HomeAppProps) {
  

  
  const nonEmptyCategories = useMemo(() => {
    const articleCategoryIds = new Set(articles.map(a => a.category))
    return categories.filter(c => articleCategoryIds.has(c.id))
  }, [articles])

  const statsArticleCount = articles.length
  const statsAuthorCount = useMemo(() => {
    const articleCats = new Set(articles.map(a => a.category))
    return categories.filter(c => CHEF_IDS.has(c.id) && articleCats.has(c.id)).length
  }, [articles])
  const statsCategoryCount = useMemo(() => {
    const articleCats = new Set(articles.map(a => a.category))
    return categories.filter(c => articleCats.has(c.id)).length
  }, [articles])

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState<'home' | 'archive' | 'about'>('home')
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash
      setActiveSection(hash === '#about' ? 'about' : hash === '#categories' || hash === '#archive' || new URLSearchParams(window.location.search).has('q') ? 'archive' : 'home')
    }
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync) }
  }, [])

  const [commandOpen, setCommandOpen] = useState(false)
  const commandOpenRef = useRef(false)
  useEffect(() => { commandOpenRef.current = commandOpen }, [commandOpen])

  // FIX B-5: Safe hydration — start with empty string, then read URL in useEffect.
  const [searchQuery, setSearchQuery] = useState('')
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const initial = params.get('q') ?? ''
    if (initial) {
      setSearchQuery(initial)
      window.setTimeout(() => {
        document.getElementById('archive')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 0)
    }
    if (params.get('command') === '1') {
      setCommandOpen(true)
      params.delete('command')
      const qs = params.toString()
      window.history.replaceState({}, '', qs ? `?${qs}` : window.location.pathname)
    }
  }, [])
  // Hydration-safe theme state: SSR and the first client render both use
  // "dark" to match the static HTML. The pre-paint script in BaseLayout has
  // already applied the real visual theme to <html>, so this only synchronises
  // React controls after mount without causing hydration mismatches.
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [themeReady, setThemeReady] = useState(false)

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    setThemeReady(true)
  }, [])

  // FIX P-2: bottom bar visibility now reads from the shared chrome-visibility
  // store (single passive scroll listener, rAF-throttled). Previously HomeApp
  // attached its OWN scroll listener in addition to useScrollProgress'.
  const barVisible = useChromeVisible()

  useEffect(() => {
    if (!themeReady) return
    safeSetItem('theme', theme)
    const root = document.documentElement
    root.style.colorScheme = theme
    root.classList.toggle('dark', theme === 'dark')
    // Keep the single <meta name="theme-color"> in sync so Android Chrome
    // updates its system bar immediately when the user toggles theme.
    const meta = document.getElementById('theme-color-meta')
    if (meta) meta.setAttribute('content', theme === 'dark' ? THEME_DARK : THEME_LIGHT)
  }, [theme, themeReady])

  const toggleTheme = useCallback(() => setTheme(t => (t === 'dark' ? 'light' : 'dark')), [])

  const syncUrlQuery = useCallback((query: string) => {
    const params = new URLSearchParams(window.location.search)
    if (query.trim()) params.set('q', query)
    else params.delete('q')
    const qs = params.toString()
    window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
  }, [])

  const handleSelectCategory = useCallback((id: string | null) => {
    setSelectedCategory(id)
    setActiveSection('archive')
    setSearchQuery('')
    syncUrlQuery('')
    window.setTimeout(() => {
      document.getElementById('archive')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }, [syncUrlQuery])


  

  

  
  
  const fuse = useMemo(() => new Fuse(articles, ARTICLE_FUSE_OPTIONS), [articles])

  const { filteredArticles, matchMap } = useMemo(() => {
    const byCategory = selectedCategory
      ? selectedCategory === 'chefs'
        ? articles.filter(a => CHEF_IDS.has(a.category))
        : articles.filter(a => a.category === selectedCategory)
      : articles

    if (!searchQuery.trim()) {
      return { filteredArticles: byCategory, matchMap: new Map() }
    }

    const results = fuse.search(searchQuery.trim())
    const map = new Map(results.map(r => [r.item.id, r.matches ?? []]))

    const filtered = selectedCategory
      ? selectedCategory === 'chefs'
        ? results.filter(r => CHEF_IDS.has(r.item.category)).map(r => r.item)
        : results.filter(r => r.item.category === selectedCategory).map(r => r.item)
      : results.map(r => r.item)

    return { filteredArticles: filtered, matchMap: map }
  }, [articles, selectedCategory, searchQuery, fuse])

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query)
    syncUrlQuery(query)
  }, [syncUrlQuery])

  const goHome = useCallback(() => {
    setActiveSection('home')
    if (window.location.hash) window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`)
    setSelectedCategory(null)
    setSearchQuery('')
    syncUrlQuery('')
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0)
  }, [syncUrlQuery])

  const scrollToSection = useCallback((id: string) => {
    if (id === 'categories' || id === 'archive' || id === 'about') {
      setActiveSection(id === 'about' ? 'about' : 'archive')
      const hash = `#${id}`
      if (window.location.hash !== hash) window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
    }
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0)
  }, [])

  

  const openArticle = useCallback((article: ArticleClientMeta) => {
    void navigateTo(`/articles/${article.id}/`)
  }, [])

  const closeCommand = useCallback(() => setCommandOpen(false), [setCommandOpen])
  const handleCommandSelectCategory = useCallback((id: string) => {
    // Close the modal first; then wait two frames so the body overflow lock is
    // restored before we scroll. This avoids iOS/Chrome races where
    // scrollIntoView runs against a still-locked <body>.
    setCommandOpen(false)
    setSelectedCategory(id)
    setSearchQuery('')
    syncUrlQuery('')
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection('archive')))
  }, [scrollToSection, syncUrlQuery])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && target?.tagName !== 'INPUT' && target?.tagName !== 'TEXTAREA') {
        if (commandOpenRef.current && target?.closest('[role="dialog"]')) return
        e.preventDefault()
        setCommandOpen(v => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const activeHomeDestination = activeSection === 'archive' ? '/#categories' : activeSection === 'about' ? '/#about' : '/'

  return (
    <div className="min-h-screen bg-[var(--bg-main)] transition-colors dark:bg-stone-950">
      <ErrorBoundary>
        <Header
          theme={theme}
          activeHomeDestination={activeHomeDestination}
          onToggleTheme={toggleTheme}
          onGoHome={goHome}
          onGoCategories={() => scrollToSection('categories')}
          onGoArticles={() => { navigateTo('/materials/') }}
          onGoAbout={() => scrollToSection('about')}
          onOpenCommand={() => setCommandOpen(v => !v)}
        />
        {/*
          id="main-content" is the target of the global skip-to-content link
          rendered in BaseLayout.astro. <main> is the correct landmark.
        */}
        <main id="main-content">
          <Hero
            totalArticles={articles.length}
            onSelectCategory={handleSelectCategory}
          />
          <StatsBar
            articleCount={statsArticleCount}
            authorCount={statsAuthorCount}
            categoryCount={statsCategoryCount}
            onGoToArticles={() => { navigateTo('/materials/') }}
          />
          <MainCategories
            articles={articles}
            onSelectCategory={handleSelectCategory}
          />
          <CanonGateway />
          <ContinueReading articles={articles} onArticleClick={openArticle} />
          <Categories
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            allArticles={articles}
          />
          
          {(searchQuery.trim() !== '' || selectedCategory !== null) && (
            <ArticlesGrid
              articles={filteredArticles}
              allArticles={articles}
              categories={nonEmptyCategories}
              onArticleClick={openArticle}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              searchQuery={searchQuery}
              matchMap={matchMap as Map<string, ReadonlyArray<FuseResultMatch>>}
            />
          )}

          <DashboardBento articles={articles} onArticleClick={openArticle} />
          <LatestMaterials articles={articles} />

        </main>
        <Footer />
        {commandOpen && (
          <Suspense fallback={null}>
            <CommandPalette
              open={commandOpen}
              articles={articles}
              onClose={closeCommand}
              onOpenArticle={openArticle}
              initialQuery={searchQuery}
              onSelectCategory={handleCommandSelectCategory}
            />
          </Suspense>
        )}
        <MobileBottomBar
          onGoHome={goHome}
          onGoCategories={() => scrollToSection('categories')}
          onGoArticles={() => { navigateTo('/materials/') }}
          onGoAbout={() => scrollToSection('about')}
          onOpenCommand={() => setCommandOpen(v => !v)}
          visible={barVisible}
          activeSection={activeSection}
        />
        <UpdateNotification />
        <ToastContainer />
        <ScrollProgress />
        <ScrollToTop />
        {/* Премиальный курсор с золотым трейлом + посимвольной подсветкой
            заголовков. Перенесён из ARENA AI drop 1-в-1. Сам компонент
            на mobile / touch-устройствах гасит себя через ранний return. */}
        <Cursor theme={theme} />
      </ErrorBoundary>
    </div>
  )
}