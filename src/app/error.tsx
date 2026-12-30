import React from 'react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { LovableHeart } from '../components/Icons'
import { Button } from '../components/ui/button'
import { ROUTES } from './routes'

export const RouteErrorPage: React.FC = () => {
  const error = useRouteError()
  let title = 'Something went wrong'
  let message = 'An unexpected error occurred while rendering this page.'

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText || 'Error'}`
    if (typeof error.data === 'string' && error.data) {
      message = error.data
    }
  } else if (error instanceof Error) {
    message = error.message
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-6 py-16 text-center">
      <LovableHeart size={40} />
      <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
        <AlertTriangle size={22} />
      </div>
      <h1 className="mt-4 font-[var(--font-display)] text-[28px] font-bold tracking-[-0.03em] text-[var(--ink)]">
        {title}
      </h1>
      <p className="mt-2 max-w-md text-[13.5px] text-[var(--ink-55)]">{message}</p>
      <div className="mt-6 flex items-center gap-2.5">
        <Button variant="primary" onClick={() => window.location.reload()}>
          <RefreshCw size={14} /> Reload
        </Button>
        <Button variant="secondary" asChild>
          <Link to={ROUTES.HOME}>Back to Home</Link>
        </Button>
      </div>
    </div>
  )
}
