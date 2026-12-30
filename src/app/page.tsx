import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Clapperboard,
  Clock,
  FolderKanban,
  Info,
  LayoutGrid,
  Link2,
  Loader2,
  LogOut,
  Menu,
  Mic,
  Plus,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  SquarePen,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { api, ApiError, buildGradientStyle } from '../lib/api'
import type { ProjectSummaryResponse } from '../lib/types'
import { ROUTES } from './routes'
import { LovableHeart } from '../components/Icons'
import { ProjectCard } from '../components/ProjectCard'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu'
import { cn } from '../lib/utils'

type SheetTab = 'my-projects' | 'recent' | 'templates'

const SNOWFLAKES: Array<{ top: string; left: string; size: number; opacity: number; delay: string }> = [
  { top: '6%', left: '54%', size: 11, opacity: 0.72, delay: '0s' },
  { top: '9%', left: '10%', size: 7, opacity: 0.55, delay: '1.2s' },
  { top: '12%', left: '84%', size: 9, opacity: 0.65, delay: '0.4s' },
  { top: '15%', left: '22%', size: 12, opacity: 0.68, delay: '2.1s' },
  { top: '19%', left: '72%', size: 10, opacity: 0.62, delay: '0.8s' },
  { top: '24%', left: '3%', size: 9, opacity: 0.6, delay: '1.7s' },
  { top: '29%', left: '88%', size: 8, opacity: 0.52, delay: '0.2s' },
  { top: '34%', left: '13%', size: 10, opacity: 0.58, delay: '2.6s' },
  { top: '41%', left: '28%', size: 8, opacity: 0.45, delay: '1.1s' },
  { top: '42%', left: '58%', size: 12, opacity: 0.66, delay: '0.6s' },
  { top: '44%', left: '92%', size: 8, opacity: 0.55, delay: '1.9s' },
  { top: '48%', left: '89%', size: 9, opacity: 0.62, delay: '2.4s' },
  { top: '57%', left: '77%', size: 8, opacity: 0.5, delay: '0.9s' },
  { top: '61%', left: '37%', size: 11, opacity: 0.68, delay: '1.5s' },
  { top: '66%', left: '63%', size: 9, opacity: 0.58, delay: '0.3s' },
  { top: '68%', left: '84%', size: 10, opacity: 0.6, delay: '2.2s' },
  { top: '72%', left: '10%', size: 11, opacity: 0.65, delay: '1.3s' },
  { top: '74%', left: '92%', size: 8, opacity: 0.48, delay: '0.7s' },
]

export const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuth, authUser, settings, templates, remixTemplate, logout, setSettingsOpen, showToast } =
    useApp()

  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState<'build' | 'plan'>('build')
  const [attachments, setAttachments] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const [backendProjects, setBackendProjects] = useState<ProjectSummaryResponse[]>([])
  const [loadingProjects, setLoadingProjects] = useState(() => isAuth)

  const [sheetTab, setSheetTab] = useState<SheetTab>(() => (isAuth ? 'my-projects' : 'templates'))
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const fileRef = useRef<HTMLInputElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const displayName = authUser?.name || authUser?.username || settings.displayName || 'Builder'
  const firstName = displayName.split(/\s+/)[0] || 'Builder'
  const avatarLetter = firstName.charAt(0).toUpperCase() || 'L'

  // Fetch user's real backend projects when authenticated
  useEffect(() => {
    if (!isAuth) return

    let cancelled = false
    api
      .getProjects()
      .then((list) => {
        if (!cancelled) {
          setBackendProjects(list)
          setSheetTab((prev) => (prev === 'templates' && list.length > 0 ? 'my-projects' : prev))
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) {
          logout()
          setBackendProjects([])
          setSheetTab('templates')
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingProjects(false)
      })

    return () => {
      cancelled = true
    }
  }, [isAuth, logout])

  const visibleProjects = useMemo(() => (isAuth ? backendProjects : []), [isAuth, backendProjects])
  const effectiveSheetTab: SheetTab = !isAuth && sheetTab !== 'templates' ? 'templates' : sheetTab

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const base =
      effectiveSheetTab === 'recent'
        ? [...visibleProjects].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        : visibleProjects
    if (!q) return base
    return base.filter((p) => p.name.toLowerCase().includes(q))
  }, [visibleProjects, searchQuery, effectiveSheetTab])

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return templates
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    )
  }, [templates, searchQuery])

  const handleSubmit = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? prompt).trim()
    if (!text || submitting) return

    if (!isAuth) {
      navigate(ROUTES.LOGIN, {
        state: { from: ROUTES.HOME, pendingPrompt: text },
      })
      return
    }

    const words = text.replace(/[^\w\s-]/g, '').trim().split(/\s+/).slice(0, 5).join(' ')
    const projectName = words ? (words.length > 42 ? `${words.slice(0, 42)}…` : words) : 'New Lovable App'

    setSubmitting(true)
    try {
      const created = await api.createProject(projectName)
      setPrompt('')
      setAttachments([])
      navigate(ROUTES.PROJECT_DETAIL(created.id), {
        state: { initialPrompt: text },
      })
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not create project via API gateway')
    } finally {
      setSubmitting(false)
    }
  }

  const handleFocusSearch = () => {
    setSearchOpen(true)
    setMobileMenuOpen(false)
    window.setTimeout(() => {
      searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      searchInputRef.current?.focus()
    }, 60)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col px-2.5 py-3">
      {/* Top logo */}
      <div className="mb-3 flex items-center justify-between px-1.5">
        <Link to={ROUTES.HOME} className="inline-flex items-center gap-2">
          <LovableHeart size={20} />
        </Link>
        <button
          type="button"
          className="rounded-md p-1 text-[var(--ld-text-muted)] hover:bg-[var(--ld-surface-hover)] hover:text-[var(--ld-text)] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Workspace selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="ld-ws-switcher">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-amber-500 to-orange-600 text-[11px] font-bold text-white">
                {avatarLetter}
              </span>
              <span className="truncate text-[13px] font-medium text-[var(--ld-text)]">
                {isAuth ? `${firstName}'s Lovable` : 'Lovable'}
              </span>
            </span>
            <ChevronDown size={13} className="shrink-0 text-[var(--ld-text-muted)]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[216px]">
          <DropdownMenuLabel>
            {isAuth ? authUser?.username || displayName : 'Guest workspace'}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
            <Settings size={14} /> Settings &amp; API
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={ROUTES.PRICING} className="flex items-center gap-2">
              <Sparkles size={14} /> Pricing
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={ROUTES.COMMUNITY} className="flex items-center gap-2">
              <FolderKanban size={14} /> Community
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {isAuth ? (
            <DropdownMenuItem
              destructive
              onSelect={() => {
                logout()
                showToast('Signed out')
                navigate(ROUTES.LOGIN)
              }}
            >
              <LogOut size={14} /> Sign out
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => navigate(ROUTES.LOGIN)}>
              <LogOut size={14} /> Sign in
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Primary navigation */}
      <nav className="mt-3 flex flex-col gap-0.5" aria-label="Workspace navigation">
        <button
          type="button"
          className="ld-nav-item active"
          onClick={() => {
            setMobileMenuOpen(false)
            textareaRef.current?.focus()
          }}
        >
          <SquarePen size={14} />
          <span>New</span>
        </button>

        <button type="button" className="ld-nav-item" onClick={handleFocusSearch}>
          <Search size={14} />
          <span>Search</span>
        </button>

        <Link
          to={ROUTES.PROJECTS}
          className="ld-nav-item"
          onClick={() => setMobileMenuOpen(false)}
        >
          <LayoutGrid size={14} />
          <span>Projects</span>
        </Link>

        <button
          type="button"
          className="ld-nav-item"
          onClick={() => {
            setMobileMenuOpen(false)
            setSettingsOpen(true)
          }}
        >
          <Link2 size={14} />
          <span>Connectors</span>
        </button>

        <button
          type="button"
          className="ld-nav-item"
          onClick={() => {
            setMobileMenuOpen(false)
            showToast('Automations coming soon')
          }}
        >
          <Clock size={14} />
          <span>Automations</span>
        </button>
      </nav>

      {/* Projects list */}
      <div className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="mb-1.5 px-2.5 text-[11px] font-medium text-zinc-500">Projects</div>
        <div className="flex-1 space-y-0.5 overflow-y-auto pr-0.5">
          {!isAuth ? (
            <button
              type="button"
              onClick={() => navigate(ROUTES.LOGIN)}
              className="ld-nav-item text-zinc-400"
            >
              <Plus size={13} />
              <span>Sign in to see projects</span>
            </button>
          ) : loadingProjects ? (
            <div className="flex items-center gap-2 px-2.5 py-2 text-[12px] text-zinc-500">
              <Loader2 size={12} className="animate-spin" />
              <span>Loading…</span>
            </div>
          ) : visibleProjects.length === 0 ? (
            <div className="px-2.5 py-1.5 text-[12px] text-zinc-500">No projects yet</div>
          ) : (
            visibleProjects.slice(0, 12).map((proj) => (
              <Link
                key={proj.id}
                to={ROUTES.PROJECT_DETAIL(proj.id)}
                className="ld-project-row"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded bg-[var(--ld-surface-active)] text-[9.5px] font-semibold uppercase text-[var(--ld-text)]">
                  {proj.name.charAt(0)}
                </span>
                <span className="truncate">{proj.name}</span>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Bottom Share Lovable card & profile */}
      <div className="mt-3 space-y-2.5 pt-2">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.origin)
            showToast('Invite link copied to clipboard')
          }}
          className="ld-share-card"
        >
          <div className="relative z-10 text-left">
            <div className="text-[12.5px] font-semibold text-[var(--ld-text)]">Share Lovable</div>
            <div className="text-[11px] text-[var(--ld-text-muted)]">Up to 400 credits per referral</div>
          </div>
          <div className="ld-share-heart" aria-hidden="true">
            <LovableHeart size={30} />
          </div>
        </button>

        <div className="flex items-center justify-between px-1">
          {isAuth ? (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-2 rounded-lg px-1 py-1 text-[12px] text-[var(--ld-text-muted)] transition hover:text-[var(--ld-text)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-fuchsia-500 text-[10px] font-bold text-white">
                {avatarLetter}
              </span>
              <span className="max-w-[130px] truncate">{displayName}</span>
            </button>
          ) : (
            <div className="flex w-full items-center gap-1.5">
              <Link
                to={ROUTES.LOGIN}
                className="flex-1 rounded-lg border border-[var(--ld-border-strong)] bg-[var(--ld-surface-soft)] px-2.5 py-1.5 text-center text-[12px] font-medium text-[var(--ld-text)] hover:bg-[var(--ld-surface-hover)]"
              >
                Log in
              </Link>
              <Link
                to={ROUTES.SIGNUP}
                className="flex-1 rounded-lg bg-[var(--ld-send-bg)] px-2.5 py-1.5 text-center text-[12px] font-semibold text-[var(--ld-send-fg)] hover:opacity-90"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="ld-shell">
      {/* Desktop Sidebar */}
      <aside className="ld-sidebar hidden lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="ld-sidebar relative z-10 w-[240px] shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Gradient Dashboard Canvas */}
      <div className="ld-main">
        {/* Decorative floating snowflakes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((flake, i) => (
            <span
              key={i}
              className="ld-snowflake"
              style={{
                top: flake.top,
                left: flake.left,
                fontSize: `${flake.size}px`,
                opacity: flake.opacity,
                animationDelay: flake.delay,
              }}
            >
              ❄
            </span>
          ))}
        </div>

        {/* Mobile top bar */}
        <header className="relative z-10 flex h-12 items-center justify-between px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--ld-border-strong)] bg-[var(--ld-mobile-bar-bg)] text-[var(--ld-text)] backdrop-blur"
            aria-label="Open menu"
          >
            <Menu size={16} />
          </button>
          <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--ld-hero-text)]">
            <LovableHeart size={19} />
            Lovable
          </div>
          {isAuth ? (
            <Link
              to={ROUTES.PROJECTS}
              className="rounded-lg border border-[var(--ld-border-strong)] bg-[var(--ld-mobile-bar-bg)] px-2.5 py-1 text-[12px] font-medium text-[var(--ld-text)] backdrop-blur"
            >
              Projects
            </Link>
          ) : (
            <Link
              to={ROUTES.LOGIN}
              className="rounded-lg bg-[var(--ld-send-bg)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ld-send-fg)]"
            >
              Log in
            </Link>
          )}
        </header>

        {/* Centered Hero Section */}
        <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-10 pt-10 lg:pt-16">
          {/* Announcement badge */}
          <button
            type="button"
            onClick={() => {
              const sample = 'Build a sleek mobile habit tracker app with streaks and dark mode'
              setPrompt(sample)
              textareaRef.current?.focus()
            }}
            className="ld-announce-pill"
          >
            <span className="rounded-full bg-[#2563eb] px-2 py-0.5 text-[10.5px] font-semibold text-white">
              Limited time
            </span>
            <span className="text-[12px] font-medium text-[var(--ld-text)]">
              Build a mobile app, first prompt free
            </span>
            <Info size={13} className="text-[var(--ld-text-muted)]" />
          </button>

          {/* Headline */}
          <h1 className="mt-6 text-center font-[var(--font-display)] text-[28px] font-semibold tracking-[-0.03em] text-[var(--ld-hero-text)] sm:text-[34px]">
            {isAuth ? `Let's build something, ${firstName}` : "Let's build something Lovable"}
          </h1>

          {/* Glass prompt composer */}
          <div className="ld-composer mt-6 w-full max-w-[600px]">
            {attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {attachments.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--ld-border-strong)] bg-[var(--ld-surface-hover)] px-2.5 py-0.5 text-[11px] text-[var(--ld-text)]"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((a) => a !== name))}
                      aria-label={`Remove ${name}`}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <textarea
              ref={textareaRef}
              className="ld-composer-textarea"
              placeholder="Ask Lovable to build..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit()
                }
              }}
              rows={2}
            />

            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const names = Array.from(e.target.files || []).map((f) => f.name)
                    if (names.length) setAttachments((prev) => [...prev, ...names])
                    e.target.value = ''
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ld-text-muted)] transition hover:bg-[var(--ld-surface-hover)] hover:text-[var(--ld-text)]"
                  aria-label="Attach files"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium text-[var(--ld-text)] transition hover:bg-[var(--ld-surface-hover)]"
                    >
                      <span>{mode === 'build' ? 'Build' : 'Plan'}</span>
                      <ChevronDown size={12} className="text-[var(--ld-text-muted)]" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[140px]">
                    <DropdownMenuItem onSelect={() => setMode('build')}>
                      Build mode
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setMode('plan')}>
                      Plan mode
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <button
                  type="button"
                  onClick={() => showToast('Voice prompt coming soon')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ld-text-muted)] transition hover:bg-[var(--ld-surface-hover)] hover:text-[var(--ld-text)]"
                  aria-label="Voice input"
                >
                  <Mic size={15} />
                </button>

                <button
                  type="button"
                  disabled={!prompt.trim() || submitting}
                  onClick={() => handleSubmit()}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ld-send-bg)] text-[var(--ld-send-fg)] transition hover:opacity-90 disabled:opacity-30"
                  aria-label="Send prompt"
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <ArrowUp size={15} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Action chips below composer */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              className="ld-quick-chip"
              onClick={() =>
                handleSubmit('Build a modern mobile app dashboard with navigation tabs and dark UI')
              }
            >
              <Smartphone size={13} className="text-[var(--ld-text-muted)]" />
              <span>Build a mobile app</span>
            </button>
            <button
              type="button"
              className="ld-quick-chip"
              onClick={() =>
                handleSubmit('Create a creative studio landing page for AI videos and image generation')
              }
            >
              <Clapperboard size={13} className="text-[var(--ld-text-muted)]" />
              <span>Create videos and images</span>
            </button>
          </div>
        </section>

        {/* Bottom Docked Projects & Templates Sheet */}
        <section className="ld-bottom-sheet relative z-10 mx-2 sm:mx-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ld-border)] px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {searchOpen ? (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ld-border-strong)] bg-[var(--ld-surface-soft)] px-3 py-1">
                  <Search size={13} className="text-[var(--ld-text-muted)]" />
                  <input
                    ref={searchInputRef}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search…"
                    className="w-32 bg-transparent text-[12px] text-[var(--ld-text)] placeholder:text-[var(--ld-text-subtle)] outline-none sm:w-44"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-[var(--ld-text-muted)] hover:text-[var(--ld-text)]"
                      aria-label="Clear search"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(true)
                    window.setTimeout(() => searchInputRef.current?.focus(), 40)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium text-[var(--ld-text-muted)] transition hover:bg-[var(--ld-surface-hover)] hover:text-[var(--ld-text)]"
                >
                  <Search size={13} />
                  <span>Search</span>
                </button>
              )}

              <button
                type="button"
                className={cn('ld-sheet-tab', effectiveSheetTab === 'my-projects' && 'active')}
                onClick={() => setSheetTab('my-projects')}
              >
                My projects
              </button>
              <button
                type="button"
                className={cn('ld-sheet-tab', effectiveSheetTab === 'recent' && 'active')}
                onClick={() => setSheetTab('recent')}
              >
                Recently viewed
              </button>
              <button
                type="button"
                className={cn('ld-sheet-tab', effectiveSheetTab === 'templates' && 'active')}
                onClick={() => setSheetTab('templates')}
              >
                Lovable templates
              </button>
            </div>

            <Link
              to={effectiveSheetTab === 'templates' ? ROUTES.COMMUNITY : ROUTES.PROJECTS}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--ld-text-muted)] transition hover:text-[var(--ld-text)]"
            >
              <span>Browse all</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="p-4 sm:p-5">
            {effectiveSheetTab === 'templates' ? (
              filteredTemplates.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-[var(--ld-text-subtle)]">
                  No templates match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {filteredTemplates.slice(0, 4).map((tpl) => (
                    <div key={tpl.id} className="ld-template-wrap">
                      <ProjectCard
                        project={tpl}
                        isTemplate
                        onRemix={(p) => {
                          const remixed = remixTemplate(p)
                          navigate(ROUTES.TEMPLATE_PREVIEW(remixed.id))
                        }}
                      />
                    </div>
                  ))}
                </div>
              )
            ) : !isAuth ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--ld-border-strong)] bg-[var(--ld-surface-soft)] px-6 py-10 text-center">
                <p className="text-[13.5px] font-medium text-[var(--ld-text)]">
                  Sign in to access your backend projects
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    to={ROUTES.LOGIN}
                    className="rounded-lg bg-[var(--ld-send-bg)] px-4 py-1.5 text-[12.5px] font-semibold text-[var(--ld-send-fg)] hover:opacity-90"
                  >
                    Sign in
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSheetTab('templates')}
                    className="rounded-lg border border-[var(--ld-border-strong)] px-4 py-1.5 text-[12.5px] font-medium text-[var(--ld-text)] hover:bg-[var(--ld-surface-hover)]"
                  >
                    View templates
                  </button>
                </div>
              </div>
            ) : loadingProjects ? (
              <div className="flex items-center justify-center gap-2 py-12 text-[13px] text-[var(--ld-text-muted)]">
                <Loader2 size={16} className="animate-spin" />
                <span>Loading your projects…</span>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--ld-border-strong)] bg-[var(--ld-surface-soft)] px-6 py-10 text-center">
                <p className="text-[13.5px] font-medium text-[var(--ld-text)]">
                  {searchQuery ? 'No matching projects found' : 'No projects yet'}
                </p>
                <p className="mt-1 text-[12px] text-[var(--ld-text-subtle)]">
                  Describe an app in the prompt box above to create your first project.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProjects.slice(0, 8).map((project) => (
                  <article
                    key={project.id}
                    className="ld-project-card group"
                    onClick={() => navigate(ROUTES.PROJECT_DETAIL(project.id))}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && navigate(ROUTES.PROJECT_DETAIL(project.id))
                    }
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--ld-card-bg)]">
                      {project.thumbnailUrl ? (
                        <img
                          src={project.thumbnailUrl}
                          alt={project.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center transition-transform duration-300 group-hover:scale-105"
                          style={buildGradientStyle(project.name)}
                        >
                          <span className="rounded-xl bg-black/25 px-3 py-1.5 font-[var(--font-display)] text-[14px] font-semibold text-white backdrop-blur-sm">
                            {project.name.slice(0, 22)}
                          </span>
                        </div>
                      )}
                      {project.role && (
                        <span className="absolute right-2.5 top-2.5 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white backdrop-blur">
                          {project.role}
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-[var(--ld-text)]">
                          {project.name}
                        </div>
                        <div className="text-[11px] text-[var(--ld-text-subtle)]">
                          {new Date(project.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
