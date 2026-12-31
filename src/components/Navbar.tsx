import React, { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { ROUTES } from '../routes'
import { LovableHeart, LogOutIcon, ProjectsIcon, SettingsIcon, UserIcon } from './Icons'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { cn } from '../lib/utils'
import { toast } from 'sonner'

export const Navbar: React.FC = () => {
  const navigate = useNavigate()
  const { isAuth, authUser, settings, setSettingsOpen, logout } = useApp()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const displayName = authUser?.name || authUser?.username || settings.displayName || 'Builder'
  const initials = displayName
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className={cn('navbar', scrolled && 'scrolled')}>
      <div className="navbar-left">
        <Link to={ROUTES.HOME} className="brand-mark">
          <LovableHeart size={24} />
          <span>Lovable</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to={ROUTES.COMMUNITY}
            className={({ isActive }) =>
              cn('nav-link', isActive && 'bg-[var(--bg-active)] text-[var(--ink)]')
            }
          >
            Community
          </NavLink>
          <NavLink
            to={ROUTES.PROJECTS}
            className={({ isActive }) =>
              cn('nav-link', isActive && 'bg-[var(--bg-active)] text-[var(--ink)]')
            }
          >
            Projects
          </NavLink>
          <NavLink
            to={ROUTES.PRICING}
            className={({ isActive }) =>
              cn('nav-link', isActive && 'bg-[var(--bg-active)] text-[var(--ink)]')
            }
          >
            Pricing
          </NavLink>
          <a href="https://docs.lovable.dev" target="_blank" rel="noreferrer" className="nav-link">
            Docs
          </a>
        </nav>
      </div>

      <div className="navbar-right">
        {isAuth ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="avatar-pill">
                <span className="avatar-circle">{initials}</span>
                <span className="max-w-[140px] truncate">{displayName}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[220px]">
              <DropdownMenuLabel>
                <div className="truncate font-semibold text-[var(--ink)]">{displayName}</div>
                {authUser?.username && (
                  <div className="truncate text-[11px] font-normal text-[var(--ink-55)]">
                    {authUser.username}
                  </div>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to={ROUTES.PROJECTS} className="flex items-center gap-2">
                  <ProjectsIcon size={14} /> My Projects
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
                <SettingsIcon size={14} /> Settings &amp; API
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                destructive
                onSelect={() => {
                  logout()
                  toast('Signed out')
                  navigate(ROUTES.LOGIN)
                }}
              >
                <LogOutIcon size={14} /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <>
            <Button variant="ghost" asChild>
              <Link to={ROUTES.LOGIN}>Log in</Link>
            </Button>
            <Button variant="primary" asChild>
              <Link to={ROUTES.SIGNUP}>
                <UserIcon size={14} /> Get started
              </Link>
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
