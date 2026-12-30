import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, FolderKanban } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { LovableHeart } from '../components/Icons'
import { Button } from '../components/ui/button'
import { ROUTES } from './routes'

export const NotFoundPage: React.FC = () => {
  const location = useLocation()

  return (
    <div className="home-shell">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <LovableHeart size={42} />
        <p className="mt-5 font-mono text-[12px] font-semibold uppercase tracking-widest text-[var(--ink-40)]">
          404 · Not Found
        </p>
        <h1 className="mt-2 font-[var(--font-display)] text-[34px] font-bold tracking-[-0.03em] text-[var(--ink)]">
          Page not found
        </h1>
        <p className="mt-2 max-w-md text-[14px] text-[var(--ink-55)]">
          No route matches <code className="rounded bg-[var(--bg-hover)] px-1.5 py-0.5 font-mono text-[12.5px]">{location.pathname}</code>.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <Button variant="primary" asChild>
            <Link to={ROUTES.HOME}>
              <ArrowLeft size={14} /> Back to Home
            </Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link to={ROUTES.PROJECTS}>
              <FolderKanban size={14} /> My Projects
            </Link>
          </Button>
        </div>
      </main>
    </div>
  )
}
