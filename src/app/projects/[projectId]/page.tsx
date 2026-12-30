import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../context/AppContext'
import { isBackendProjectId } from '../../../lib/api'
import { ROUTES } from '../../routes'
import { BackendWorkspace } from '../../../components/BackendWorkspace'
import type { ChatMessage, ConsoleLogEntry, ViewportSize, WorkspaceTab } from '../../../types'
import { applyPromptToFiles, makeId, nowTimestamp } from '../../../data/generator'
import { ChatPanel } from '../../../components/ChatPanel'
import { PreviewPanel } from '../../../components/PreviewPanel'
import { CodeEditor } from '../../../components/CodeEditor'
import { ExportModal, PublishModal } from '../../../components/Modals'
import {
  ChevronDownIcon,
  CodeIcon,
  ColumnsIcon,
  CopyIcon,
  DatabaseIcon,
  DownloadIcon,
  EyeIcon,
  GitHubIcon,
  HistoryIcon,
  LovableHeart,
  MonitorIcon,
  ProjectsIcon,
  RocketIcon,
  SettingsIcon,
  SmartphoneIcon,
  TabletIcon,
  TrashIcon,
  UndoIcon,
} from '../../../components/Icons'
import { Button } from '../../../components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu'
import { Tooltip } from '../../../components/ui/tooltip'
import { compileProjectToHtml, downloadTextFile } from '../../../utils/previewCompiler'
import { cn } from '../../../lib/utils'

export const WorkspacePage: React.FC = () => {
  const { projectId, tab: routeTabParam } = useParams<{ projectId: string; tab?: string }>()
  const navigate = useNavigate()
  const resolvedRouteTab: WorkspaceTab =
    routeTabParam === 'code' || routeTabParam === 'split' ? routeTabParam : 'preview'

  if (projectId && isBackendProjectId(projectId)) {
    return <BackendWorkspace projectId={projectId} routeTab={resolvedRouteTab} />
  }

  return <LocalWorkspaceView projectId={projectId} initialTab={resolvedRouteTab} navigate={navigate} />
}

const LocalWorkspaceView: React.FC<{
  projectId?: string
  initialTab: WorkspaceTab
  navigate: ReturnType<typeof useNavigate>
}> = ({ projectId, initialTab, navigate }) => {
  const {
    getProjectById,
    updateProject,
    renameProject,
    duplicateProject,
    deleteProject,
    restoreSnapshot,
    updateFile,
    addFile,
    deleteFile,
    setSettingsOpen,
    showToast,
  } = useApp()

  const project = projectId ? getProjectById(projectId) : undefined

  const [tab, setTab] = useState<WorkspaceTab>(initialTab)
  const [viewport, setViewport] = useState<ViewportSize>('desktop')
  const [activeFilePath, setActiveFilePath] = useState('index.html')
  const [chatWidth, setChatWidth] = useState(380)
  const [dragging, setDragging] = useState(false)
  const [inspectMode, setInspectMode] = useState(false)
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [consoleOpen, setConsoleOpen] = useState(false)
  const [logs, setLogs] = useState<ConsoleLogEntry[]>([])
  const [publishOpen, setPublishOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)

  const dragStartRef = useRef<{ x: number; width: number }>({ x: 0, width: 380 })

  useEffect(() => {
    if (!dragging) return
    const onMove = (e: MouseEvent) => {
      const next = dragStartRef.current.width + (e.clientX - dragStartRef.current.x)
      setChatWidth(Math.min(540, Math.max(300, next)))
    }
    const onUp = () => setDragging(false)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [dragging])

  const handleLog = (entry: Omit<ConsoleLogEntry, 'id' | 'timestamp'>) => {
    setLogs((prev) => [
      ...prev.slice(-99),
      { ...entry, id: makeId('log'), timestamp: nowTimestamp() },
    ])
  }

  const handleElementSelected = (selector: string) => {
    setSelectedElement(selector)
    setInspectMode(false)
    showToast(`Selected ${selector}`)
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] p-6 text-center">
        <LovableHeart size={42} />
        <h1 className="mt-4 text-[22px] font-bold">Project not found</h1>
        <p className="mt-1 text-[13.5px] text-[var(--ink-55)]">
          This project may have been deleted from your browser storage.
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="primary" onClick={() => navigate('/')}>
            Back to Home
          </Button>
          <Button variant="secondary" onClick={() => navigate('/projects')}>
            View Projects
          </Button>
        </div>
      </div>
    )
  }

  const handleSend = (prompt: string, mode: 'build' | 'plan', attachments: string[]) => {
    const now = nowTimestamp()
    const userMsg: ChatMessage = {
      id: makeId('u'),
      role: 'user',
      content: prompt,
      timestamp: now,
      mode,
      selectedElement: selectedElement || undefined,
      attachments: attachments.length ? attachments : undefined,
    }

    updateProject(project.id, (p) => ({
      ...p,
      updatedAt: now,
      messages: [...p.messages, userMsg],
    }))
    setIsGenerating(true)
    const capturedElement = selectedElement || undefined
    setSelectedElement(null)

    window.setTimeout(() => {
      const result = applyPromptToFiles(prompt, project.files, mode, capturedElement)
      const doneAt = nowTimestamp()
      const snapId = mode === 'build' ? makeId('snap') : undefined

      const assistantMsg: ChatMessage = {
        id: makeId('a'),
        role: 'assistant',
        content: result.reply,
        timestamp: doneAt,
        mode,
        thought: result.thought,
        thoughtDuration: result.thoughtDuration,
        actions: result.actions,
        snapshotId: snapId,
      }

      updateProject(project.id, (p) => ({
        ...p,
        updatedAt: doneAt,
        files: mode === 'build' ? result.files : p.files,
        messages: [...p.messages, assistantMsg],
        snapshots: snapId
          ? [
              ...p.snapshots,
              {
                id: snapId,
                label: prompt.slice(0, 42) + (prompt.length > 42 ? '…' : ''),
                timestamp: doneAt,
                files: result.files.map((f) => ({ ...f })),
              },
            ]
          : p.snapshots,
      }))
      setIsGenerating(false)
      if (mode === 'build') {
        handleLog({ level: 'info', text: `Applied update: "${prompt.slice(0, 60)}"` })
      }
    }, 650)
  }

  const handleRename = () => {
    const next = window.prompt('Rename project', project.name)
    if (next && next.trim()) renameProject(project.id, next)
  }

  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lovable-app'

  return (
    <div className="workspace">
      <header className="ws-header">
        <div className="ws-header-left">
          <Tooltip content="Back to Home">
            <Link to="/" className="ws-home-btn" aria-label="Lovable Home">
              <LovableHeart size={22} />
            </Link>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="ws-project-trigger">
                <span>{project.name}</span>
                <ChevronDownIcon size={13} className="text-[var(--ink-55)] shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Project</DropdownMenuLabel>
              <DropdownMenuItem onSelect={handleRename}>Rename project</DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  const copy = duplicateProject(project.id)
                  if (copy) navigate(ROUTES.TEMPLATE_PREVIEW(copy.id))
                }}
              >
                <CopyIcon size={14} /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  const html = compileProjectToHtml(project.files, { forExport: true })
                  downloadTextFile(`${slug}.html`, html, 'text/html;charset=utf-8')
                  showToast(`Downloaded ${slug}.html`)
                }}
              >
                <DownloadIcon size={14} /> Download HTML
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/projects" className="flex items-center gap-2">
                  <ProjectsIcon size={14} /> All Projects
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
                <SettingsIcon size={14} /> Settings &amp; AI
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                destructive
                onSelect={() => {
                  deleteProject(project.id)
                  navigate('/projects')
                }}
              >
                <TrashIcon size={14} /> Delete project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <span className="ws-badge-subtle">
            {project.visibility === 'public' ? 'Public' : 'Private'}
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="icon" aria-label="Version history">
                <HistoryIcon size={14} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[260px]">
              <DropdownMenuLabel>Version History ({project.snapshots.length})</DropdownMenuLabel>
              {[...project.snapshots].reverse().map((snap) => (
                <DropdownMenuItem
                  key={snap.id}
                  onSelect={() => restoreSnapshot(project.id, snap.id)}
                  className="justify-between"
                >
                  <span className="flex items-center gap-2 truncate">
                    <UndoIcon size={13} className="shrink-0 text-[var(--ink-40)]" />
                    <span className="truncate">{snap.label}</span>
                  </span>
                  <span className="ml-2 shrink-0 text-[11px] text-[var(--ink-40)]">
                    {new Date(snap.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="ws-header-center">
          <div className="segmented" role="tablist" aria-label="Workspace view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'preview'}
              className={cn('segmented-btn', tab === 'preview' && 'active')}
              onClick={() => setTab('preview')}
            >
              <EyeIcon size={13} /> Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'split'}
              className={cn('segmented-btn hidden md:inline-flex', tab === 'split' && 'active')}
              onClick={() => setTab('split')}
            >
              <ColumnsIcon size={13} /> Split
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'code'}
              className={cn('segmented-btn', tab === 'code' && 'active')}
              onClick={() => setTab('code')}
            >
              <CodeIcon size={13} /> Code
            </button>
          </div>
        </div>

        <div className="ws-header-right">
          {tab !== 'code' && (
            <div className="hidden sm:flex items-center gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5">
              <Tooltip content="Desktop">
                <Button
                  variant="icon"
                  active={viewport === 'desktop'}
                  className="h-6 w-6"
                  onClick={() => setViewport('desktop')}
                  aria-label="Desktop viewport"
                >
                  <MonitorIcon size={13} />
                </Button>
              </Tooltip>
              <Tooltip content="Tablet (768px)">
                <Button
                  variant="icon"
                  active={viewport === 'tablet'}
                  className="h-6 w-6"
                  onClick={() => setViewport('tablet')}
                  aria-label="Tablet viewport"
                >
                  <TabletIcon size={13} />
                </Button>
              </Tooltip>
              <Tooltip content="Mobile (390px)">
                <Button
                  variant="icon"
                  active={viewport === 'mobile'}
                  className="h-6 w-6"
                  onClick={() => setViewport('mobile')}
                  aria-label="Mobile viewport"
                >
                  <SmartphoneIcon size={13} />
                </Button>
              </Tooltip>
            </div>
          )}

          <Tooltip content="Database / Backend (Coming soon)">
            <Button
              variant="icon"
              className="hidden md:inline-flex"
              onClick={() => showToast('Supabase integration can be wired in next!')}
              aria-label="Database"
            >
              <DatabaseIcon size={14} />
            </Button>
          </Tooltip>

          <Tooltip content="Export / GitHub Sync">
            <Button variant="icon" onClick={() => setExportOpen(true)} aria-label="Export">
              <GitHubIcon size={15} />
            </Button>
          </Tooltip>

          <Button variant="publish" size="sm" onClick={() => setPublishOpen(true)}>
            <RocketIcon size={13} /> Publish
          </Button>
        </div>
      </header>

      <div className="ws-body">
        <ChatPanel
          messages={project.messages}
          isGenerating={isGenerating}
          width={chatWidth}
          inspectMode={inspectMode}
          selectedElement={selectedElement}
          onToggleInspect={() => setInspectMode((v) => !v)}
          onClearSelectedElement={() => setSelectedElement(null)}
          onSend={handleSend}
          onOpenFile={(path) => {
            setActiveFilePath(path)
            if (tab === 'preview') setTab('split')
          }}
          onRestoreSnapshot={(snapId) => restoreSnapshot(project.id, snapId)}
        />

        <div
          className={cn('ws-resizer', dragging && 'dragging')}
          onMouseDown={(e) => {
            dragStartRef.current = { x: e.clientX, width: chatWidth }
            setDragging(true)
          }}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize chat panel"
        />

        <main className="ws-main">
          <div className="ws-main-split">
            {(tab === 'preview' || tab === 'split') && (
              <PreviewPanel
                projectName={project.name}
                files={project.files}
                viewport={viewport}
                inspectMode={inspectMode}
                refreshKey={refreshKey}
                consoleOpen={consoleOpen}
                logs={logs}
                onRefresh={() => setRefreshKey((k) => k + 1)}
                onToggleConsole={() => setConsoleOpen((o) => !o)}
                onClearLogs={() => setLogs([])}
                onLog={handleLog}
                onElementSelected={handleElementSelected}
              />
            )}
            {(tab === 'code' || tab === 'split') && (
              <CodeEditor
                files={project.files}
                activePath={activeFilePath}
                onSelectPath={setActiveFilePath}
                onChangeFile={(path, content) => updateFile(project.id, path, content)}
                onAddFile={(path, lang) => addFile(project.id, path, lang)}
                onDeleteFile={(path) => deleteFile(project.id, path)}
              />
            )}
          </div>
        </main>
      </div>

      <PublishModal
        open={publishOpen}
        onOpenChange={setPublishOpen}
        project={project}
        onPublished={(url) =>
          updateProject(project.id, (p) => ({ ...p, publishedUrl: url, updatedAt: Date.now() }))
        }
      />
      <ExportModal open={exportOpen} onOpenChange={setExportOpen} project={project} />
    </div>
  )
}
