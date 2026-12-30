import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { ConsoleLogEntry, ProjectFile, ViewportSize } from '../types'
import { compileProjectToHtml } from '../utils/previewCompiler'
import {
  ExternalLinkIcon,
  GlobeIcon,
  MousePointerIcon,
  RefreshIcon,
  TerminalIcon,
  TrashIcon,
  XIcon,
} from './Icons'
import { Button } from './ui/button'
import { Tooltip } from './ui/tooltip'
import { cn } from '../lib/utils'

interface PreviewPanelProps {
  projectName: string
  files: ProjectFile[]
  viewport: ViewportSize
  inspectMode: boolean
  refreshKey: number
  consoleOpen: boolean
  logs: ConsoleLogEntry[]
  onRefresh: () => void
  onToggleConsole: () => void
  onClearLogs: () => void
  onLog: (entry: Omit<ConsoleLogEntry, 'id' | 'timestamp'>) => void
  onElementSelected: (selector: string) => void
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  projectName,
  files,
  viewport,
  inspectMode,
  refreshKey,
  consoleOpen,
  logs,
  onRefresh,
  onToggleConsole,
  onClearLogs,
  onLog,
  onElementSelected,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const [routeInput, setRouteInput] = useState('/')

  const srcDoc = useMemo(
    () =>
      compileProjectToHtml(files, {
        enableRuntimeBridge: true,
        inspectMode,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [files, refreshKey]
  )

  // Toggle inspect mode without reloading iframe
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'lovable-set-inspect', enabled: inspectMode },
      '*'
    )
  }, [inspectMode])

  // Receive forwarded console & element-picker events from iframe
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!e.data || e.data.source !== 'lovable-preview') return
      if (e.data.type === 'console') {
        onLog({ level: e.data.level || 'log', text: String(e.data.text || '') })
      } else if (e.data.type === 'element-selected' && e.data.selector) {
        onElementSelected(String(e.data.selector))
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onLog, onElementSelected])

  const openInNewTab = () => {
    const html = compileProjectToHtml(files, { forExport: true })
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'preview'

  return (
    <section className="ws-panel-frame">
      <div className="preview-toolbar">
        <div className="flex items-center gap-1">
          <Tooltip content="Refresh preview">
            <Button variant="icon" onClick={onRefresh} aria-label="Refresh preview">
              <RefreshIcon size={13} />
            </Button>
          </Tooltip>
        </div>

        <div className="preview-url-bar">
          <GlobeIcon size={12} className="shrink-0 text-[var(--ink-40)]" />
          <span className="font-mono text-[11.5px] text-[var(--ink-70)]">
            {slug}.lovable.app
          </span>
          <input
            value={routeInput}
            onChange={(e) => setRouteInput(e.target.value)}
            aria-label="Preview route"
            className="w-16 bg-transparent font-mono text-[11.5px] text-[var(--ink)] outline-none"
          />
        </div>

        <div className="flex items-center gap-1">
          <Tooltip content="Toggle console logs">
            <Button
              variant="icon"
              active={consoleOpen}
              onClick={onToggleConsole}
              aria-label="Toggle console"
            >
              <TerminalIcon size={13} />
            </Button>
          </Tooltip>
          <Tooltip content="Open in new tab">
            <Button variant="icon" onClick={openInNewTab} aria-label="Open in new tab">
              <ExternalLinkIcon size={13} />
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className="preview-stage">
        {inspectMode && (
          <div className="inspect-banner">
            <MousePointerIcon size={13} />
            Click any element to attach it to your prompt
          </div>
        )}
        <div className={cn('preview-frame-shell', viewport)}>
          <iframe
            ref={iframeRef}
            key={refreshKey}
            className="preview-iframe"
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-forms allow-modals"
            title={`${projectName} live preview`}
          />
        </div>
      </div>

      {consoleOpen && (
        <div className="console-drawer">
          <div className="console-header">
            <span className="flex items-center gap-1.5">
              <TerminalIcon size={12} /> Console ({logs.length})
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onClearLogs}
                className="rounded px-1.5 py-0.5 text-[#a1a1aa] hover:bg-white/10 hover:text-white"
                title="Clear console"
              >
                <TrashIcon size={12} />
              </button>
              <button
                type="button"
                onClick={onToggleConsole}
                className="rounded px-1.5 py-0.5 text-[#a1a1aa] hover:bg-white/10 hover:text-white"
                title="Close console"
              >
                <XIcon size={12} />
              </button>
            </div>
          </div>
          <div className="console-body">
            {logs.length === 0 ? (
              <div className="py-3 text-[#71717a]">
                No console output yet. Interact with the live preview to capture logs and errors.
              </div>
            ) : (
              logs.map((entry) => (
                <div key={entry.id} className={cn('console-line', entry.level)}>
                  <span className="shrink-0 text-[#52525b]">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                  <span className="break-all">{entry.text}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  )
}
