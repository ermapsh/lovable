import React, { useEffect, useState } from 'react'
import { AlertCircle, ChevronDown, ChevronRight, Wrench, X } from 'lucide-react'
import type { RuntimeError } from '../lib/types'
import { Button } from './ui/button'
import { cn } from '../lib/utils'

interface RuntimeErrorAlertProps {
  error: RuntimeError | null
  onDismiss: () => void
  onFix: (error: RuntimeError) => void
}

export const RuntimeErrorAlert: React.FC<RuntimeErrorAlertProps> = ({
  error,
  onDismiss,
  onFix,
}) => {
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!error) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [error, onDismiss])

  if (!error) return null

  return (
    <div className="absolute bottom-4 right-4 z-40 w-[390px] max-w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-red-500/25 bg-[#1b1b20] text-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-red-500/15 bg-red-500/10 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/20 text-red-400">
            <AlertCircle size={15} />
          </div>
          <div>
            <div className="text-[13px] font-semibold leading-tight">Issues Detected</div>
            <div className="text-[11px] text-red-300">Runtime error in preview</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          aria-label="Dismiss error"
        >
          <X size={14} />
        </button>
      </div>

      <div className="p-3.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-start gap-2 text-left"
        >
          {expanded ? (
            <ChevronDown size={14} className="mt-0.5 shrink-0 text-zinc-500" />
          ) : (
            <ChevronRight size={14} className="mt-0.5 shrink-0 text-zinc-500" />
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded border border-red-500/20 bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-300">
                {error.source || 'Runtime Error'}
              </span>
              {error.filename && (
                <span className="truncate font-mono text-[10.5px] text-zinc-400">
                  {error.filename.split('/').pop()}
                  {error.lineno ? `:${error.lineno}` : ''}
                </span>
              )}
            </div>
            <p
              className={cn(
                'break-words font-mono text-[11.5px] leading-relaxed text-zinc-200',
                !expanded && 'line-clamp-2'
              )}
            >
              {error.message}
            </p>
          </div>
        </button>

        {expanded && error.stack && (
          <pre className="mt-2.5 max-h-[160px] overflow-auto rounded-lg border border-zinc-800 bg-black/40 p-2.5 font-mono text-[10px] whitespace-pre-wrap text-zinc-400">
            {error.stack}
          </pre>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-zinc-800 bg-[#232329] px-3.5 py-2.5">
        <button
          type="button"
          onClick={onDismiss}
          className="text-[12px] text-zinc-400 hover:text-zinc-200"
        >
          Dismiss
        </button>
        <Button variant="publish" size="sm" onClick={() => onFix(error)}>
          <Wrench size={12} /> Fix issues
        </Button>
      </div>
    </div>
  )
}
