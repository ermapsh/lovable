import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { isAuthenticated } from '../lib/api'
import { ROUTES } from '../app/routes'

export interface AuthLocationState {
  from?: string
  pendingPrompt?: string
}

/**
 * Guards authenticated routes (matching project-companion's auth check).
 * Unauthenticated visitors are sent to /login with their return path preserved.
 */
export const ProtectedRoute: React.FC = () => {
  const { isAuth } = useApp()
  const location = useLocation()

  if (!isAuth && !isAuthenticated()) {
    const returnTo = `${location.pathname}${location.search}${location.hash}`
    const state: AuthLocationState = { from: returnTo }
    return <Navigate to={ROUTES.LOGIN} replace state={state} />
  }

  return <Outlet />
}

/**
 * Keeps signed-in users out of /login and /signup, sending them to /projects
 * (or their original destination when present).
 */
export const PublicOnlyRoute: React.FC = () => {
  const { isAuth } = useApp()
  const location = useLocation()
  const state = (location.state as AuthLocationState | null) ?? null

  if (isAuth || isAuthenticated()) {
    const target = state?.from && state.from !== ROUTES.LOGIN && state.from !== ROUTES.SIGNUP
      ? state.from
      : ROUTES.PROJECTS
    return <Navigate to={target} replace />
  }

  return <Outlet />
}
