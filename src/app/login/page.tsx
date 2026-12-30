import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2, Lock, Mail } from 'lucide-react'
import { api } from '../../lib/api'
import { useApp } from '../../context/AppContext'
import { ROUTES } from '../routes'
import type { AuthLocationState } from '../../components/RouteGuards'
import { LovableHeart } from '../../components/Icons'
import { Button } from '../../components/ui/button'

function projectNameFromPrompt(prompt: string): string {
  const cleaned = prompt.replace(/[^\w\s-]/g, '').trim()
  if (!cleaned) return 'New Lovable App'
  const words = cleaned.split(/\s+/).slice(0, 5).join(' ')
  return words.length > 42 ? `${words.slice(0, 42)}…` : words
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginSuccess, showToast } = useApp()

  const state = (location.state as AuthLocationState | null) ?? null
  const pendingPrompt = state?.pendingPrompt
  const from = state?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }

    setIsLoading(true)
    try {
      const response = await api.login({ username: email.trim(), password })
      loginSuccess(response.token, response.user)
      showToast('Welcome back!')

      if (pendingPrompt) {
        try {
          const created = await api.createProject(projectNameFromPrompt(pendingPrompt))
          navigate(ROUTES.PROJECT_DETAIL(created.id), {
            replace: true,
            state: { initialPrompt: pendingPrompt },
          })
          return
        } catch {
          // Fall through to projects dashboard if project creation fails
        }
      }

      const target =
        from && from !== ROUTES.LOGIN && from !== ROUTES.SIGNUP ? from : ROUTES.PROJECTS
      navigate(target, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--bg)] px-4 py-12">
      <div className="hero-gradient" aria-hidden="true">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
      </div>

      <Link
        to={ROUTES.HOME}
        className="brand-mark relative z-10 mb-8 text-[20px]"
      >
        <LovableHeart size={28} />
        <span>Lovable</span>
      </Link>

      <div className="relative z-10 w-full max-w-[420px] rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)]/95 p-8 shadow-[var(--shadow-lg)] backdrop-blur-md">
        <div className="mb-6 text-center">
          <h1 className="font-[var(--font-display)] text-[26px] font-bold tracking-[-0.03em] text-[var(--ink)]">
            Welcome back
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--ink-55)]">
            {pendingPrompt
              ? 'Sign in to start building your prompt.'
              : 'Sign in to continue to your workspace.'}
          </p>
        </div>

        {pendingPrompt && (
          <div className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-[12.5px] text-[var(--ink-70)]">
            <span className="font-semibold text-[var(--ink)]">Queued prompt: </span>
            <span className="line-clamp-2">{pendingPrompt}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <div className="relative">
              <Mail
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-40)]"
              />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="field-input has-icon w-full"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <div className="relative">
              <Lock
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-40)]"
              />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="field-input has-icon w-full"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isLoading}
            className="mt-2 w-full"
          >
            {isLoading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-[13px] text-[var(--ink-55)]">
          Don&apos;t have an account?{' '}
          <Link
            to={ROUTES.SIGNUP}
            state={state}
            className="font-semibold text-[var(--ink)] underline-offset-2 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
