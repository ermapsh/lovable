import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import {
  AlertCircle,
  Database,
  Download,
  Edit3,
  ExternalLink,
  FileCode2,
  Globe,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  ACTIVE_TAB_KEY,
  api,
  ApiError,
  buildGradientStyle,
  getProjectPreviewKey,
  OPEN_TABS_KEY,
} from '../lib/api'
import type {
  BackendChatEvent,
  FileNode,
  ProjectResponse,
  RuntimeError,
} from '../lib/types'
import type { ViewportSize, WorkspaceTab } from '../types'
import { ROUTES } from '../routes'
import { useStreamParser } from '../hooks/use-stream-parser'
import { BackendFileTree } from './BackendFileTree'
import { FileTypeIcon } from './FileTypeIcon'
import { SyntaxCodeView } from './SyntaxCodeView'
import { ShareDialog } from './ShareDialog'
import { RuntimeErrorAlert } from './RuntimeErrorAlert'
import {
  ArrowUpIcon,
  ChevronDownIcon,
  CodeIcon,
  ColumnsIcon,
  EyeIcon,
  LogOutIcon,
  LovableHeart,
  MonitorIcon,
  ProjectsIcon,
  RocketIcon,
  SettingsIcon,
  SmartphoneIcon,
  TabletIcon,
} from './Icons'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Tooltip } from './ui/tooltip'
import { cn } from '../lib/utils'
import { toast } from 'sonner'

interface UiChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
  createdAt?: string
  events?: BackendChatEvent[]
}

interface WorkspaceLocationState {
  initialPrompt?: string
}

function findFileInTree(nodes: FileNode[], targetPath: string): boolean {
  for (const node of nodes) {
    if (node.path === targetPath) return true
    if (node.children && findFileInTree(node.children, targetPath)) return true
  }
  return false
}

export const BackendWorkspace: React.FC<{
  projectId: string
  routeTab: WorkspaceTab
}> = ({ projectId, routeTab }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout, setSettingsOpen } = useApp()

  const [project, setProject] = useState<ProjectResponse | null>(null)
  const [messages, setMessages] = useState<UiChatMessage[]>([])
  const [files, setFiles] = useState<FileNode[]>([])
  const [updatedFiles, setUpdatedFiles] = useState<Map<string, string>>(() => new Map())

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadingFiles, setLoadingFiles] = useState(true)

  const [openTabs, setOpenTabs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`${OPEN_TABS_KEY}_${projectId}`)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [activeFilePath, setActiveFilePath] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`${ACTIVE_TAB_KEY}_${projectId}`)
    } catch {
      return null
    }
  })
  const [fileContent, setFileContent] = useState('')
  const [loadingFileContent, setLoadingFileContent] = useState(false)

  const tab: WorkspaceTab = routeTab
  const [viewport, setViewport] = useState<ViewportSize>('desktop')
  const [chatWidth, setChatWidth] = useState(380)
  const [dragging, setDragging] = useState(false)
  const dragStartRef = useRef<{ x: number; width: number }>({ x: 0, width: 380 })

  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const streamCleanupRef = useRef<(() => void) | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)
  const initialPromptSentRef = useRef(false)

  const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(getProjectPreviewKey(projectId))
    } catch {
      return null
    }
  })
  const [isDeploying, setIsDeploying] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [runtimeError, setRuntimeError] = useState<RuntimeError | null>(null)
  const [shareOpen, setShareOpen] = useState(false)

  const isViewer = project?.role === 'VIEWER'

  const changeTab = (next: WorkspaceTab) => {
    navigate(ROUTES.PROJECT_TAB(projectId, next), { replace: true })
  }

  // Persist open editor tabs per project
  useEffect(() => {
    try {
      if (openTabs.length > 0) {
        localStorage.setItem(`${OPEN_TABS_KEY}_${projectId}`, JSON.stringify(openTabs))
      } else {
        localStorage.removeItem(`${OPEN_TABS_KEY}_${projectId}`)
      }
    } catch {
      // ignore
    }
  }, [openTabs, projectId])

  useEffect(() => {
    try {
      if (activeFilePath) {
        localStorage.setItem(`${ACTIVE_TAB_KEY}_${projectId}`, activeFilePath)
      } else {
        localStorage.removeItem(`${ACTIVE_TAB_KEY}_${projectId}`)
      }
    } catch {
      // ignore
    }
  }, [activeFilePath, projectId])

  // Persist preview URL per project
  useEffect(() => {
    try {
      if (previewUrl) {
        localStorage.setItem(getProjectPreviewKey(projectId), previewUrl)
      }
    } catch {
      // ignore
    }
  }, [previewUrl, projectId])

  // Resizable chat divider
  useEffect(() => {
    if (!dragging) return
    const onMove = (e: MouseEvent) => {
      const next = dragStartRef.current.width + (e.clientX - dragStartRef.current.x)
      setChatWidth(Math.min(560, Math.max(300, next)))
    }
    const onUp = () => setDragging(false)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [dragging])

  // Scroll chat to bottom
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isStreaming])

  // Cleanup SSE stream on unmount
  useEffect(() => {
    return () => {
      streamCleanupRef.current?.()
    }
  }, [])

  const loadFiles = useCallback(async () => {
    setLoadingFiles(true)
    try {
      const tree = await api.getFiles(projectId)
      setFiles(tree)
      setOpenTabs((prev) => {
        if (prev.length > 0) return prev
        const defaults = ['src/pages/Index.tsx', 'pages/Index.tsx', 'src/App.tsx', 'index.html']
        for (const candidate of defaults) {
          if (findFileInTree(tree, candidate)) {
            setActiveFilePath(candidate)
            return [candidate]
          }
        }
        return prev
      })
    } catch {
      // File tree may be empty for brand-new projects
    } finally {
      setLoadingFiles(false)
    }
  }, [projectId])

  const loadProjectData = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [projectData, history] = await Promise.all([
        api.getProject(projectId),
        api.getChatHistory(projectId).catch(() => []),
      ])
      setProject(projectData)
      setMessages(
        history.map((m: any): UiChatMessage => ({
          id: m.id.toString(),
          role: m.role === 'USER' ? 'user' : 'assistant',
          content: m.content || '',
          createdAt: m.createdAt,
          events: m.events,
        }))
      )
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout()
        toast('Session expired — please sign in again')
        navigate(ROUTES.LOGIN, { replace: true })
        return
      }
      setLoadError(err instanceof Error ? err.message : 'Failed to load project')
    } finally {
      setLoading(false)
    }
  }, [projectId, logout, navigate, toast])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.getProject(projectId),
      api.getChatHistory(projectId).catch(() => []),
    ])
      .then(([projectData, history]) => {
        if (cancelled) return
        setProject(projectData)
        setLoadError(null)
        setMessages(
          history.map((m: any): UiChatMessage => ({
            id: m.id.toString(),
            role: m.role === 'USER' ? 'user' : 'assistant',
            content: m.content || '',
            createdAt: m.createdAt,
            events: m.events,
          }))
        )
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) {
          logout()
          toast('Session expired — please sign in again')
          navigate(ROUTES.LOGIN, { replace: true })
          return
        }
        setLoadError(err instanceof Error ? err.message : 'Failed to load project')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    api
      .getFiles(projectId)
      .then((tree) => {
        if (cancelled) return
        setFiles(tree)
        setOpenTabs((prev) => {
          if (prev.length > 0) return prev
          const defaults = ['src/pages/Index.tsx', 'pages/Index.tsx', 'src/App.tsx', 'index.html']
          for (const candidate of defaults) {
            if (findFileInTree(tree, candidate)) {
              setActiveFilePath(candidate)
              return [candidate]
            }
          }
          return prev
        })
      })
      .catch(() => {
        // File tree may be empty for brand-new projects
      })
      .finally(() => {
        if (!cancelled) setLoadingFiles(false)
      })

    return () => {
      cancelled = true
    }
  }, [projectId, logout, navigate, toast])

  // Load selected file content when not already in live-updated map
  const liveFileContent = activeFilePath ? updatedFiles.get(activeFilePath) : undefined
  const displayedFileContent = activeFilePath ? (liveFileContent ?? fileContent) : ''

  useEffect(() => {
    if (!activeFilePath || liveFileContent !== undefined) return

    let cancelled = false
    api
      .getFileContent(projectId, activeFilePath)
      .then((content) => {
        if (!cancelled) setFileContent(content)
      })
      .catch(() => {
        if (!cancelled) setFileContent('// Failed to load file content')
      })
      .finally(() => {
        if (!cancelled) setLoadingFileContent(false)
      })

    return () => {
      cancelled = true
    }
  }, [projectId, activeFilePath, liveFileContent])

  const handleSendMessage = useCallback(
    (rawText: string) => {
      const content = rawText.trim()
      if (!content || isStreaming || isViewer) return

      const userMsg: UiChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      }
      const aiId = `a-${Date.now() + 1}`
      const aiMsg: UiChatMessage = {
        id: aiId,
        role: 'assistant',
        content: '',
        isStreaming: true,
        createdAt: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, userMsg, aiMsg])
      setIsStreaming(true)

      streamCleanupRef.current?.()
      streamCleanupRef.current = api.streamChat(
        projectId,
        content,
        (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiId ? { ...m, content: m.content + chunk, isStreaming: true } : m
            )
          )
        },
        (path, newContent) => {
          setUpdatedFiles((prev) => new Map(prev).set(path, newContent))
          setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]))
        },
        () => {
          setMessages((prev) =>
            prev.map((m) => (m.id === aiId ? { ...m, isStreaming: false } : m))
          )
          setIsStreaming(false)
          loadFiles()
        },
        (error) => {
          toast(error.message)
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiId
                ? {
                  ...m,
                  content: m.content || 'Sorry, an error occurred while generating.',
                  isStreaming: false,
                }
                : m
            )
          )
          setIsStreaming(false)
        }
      )
    },
    [projectId, isStreaming, isViewer, loadFiles, toast]
  )

  // Auto-send queued initial prompt passed from Home / Login / Signup
  useEffect(() => {
    const state = location.state as WorkspaceLocationState | null
    if (!loading && project && state?.initialPrompt && !initialPromptSentRef.current) {
      initialPromptSentRef.current = true
      const prompt = state.initialPrompt
      navigate(location.pathname, { replace: true, state: null })
      handleSendMessage(prompt)
    }
  }, [loading, project, location.state, location.pathname, navigate, handleSendMessage])

  // Listen for runtime errors posted from deployed preview iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data
      if (data?.type === 'PreviewError' && data.payload) {
        const err = data.payload
        setRuntimeError({
          message: String(err.message || 'Unknown error'),
          source: data.subType,
          stack: err.stack,
          filename: err.source,
          lineno: err.lineno,
          colno: err.colno,
        })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const handleDeploy = async () => {
    setIsDeploying(true)
    try {
      const res = await api.deploy(projectId)
      setPreviewUrl(res.previewUrl)
      setRefreshKey((k) => k + 1)
      toast('Preview deployed!')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Deployment failed')
    } finally {
      setIsDeploying(false)
    }
  }

  const handleFixError = (err: RuntimeError) => {
    const prompt = [
      `I encountered a ${err.source || 'runtime error'} in my application:`,
      '',
      `Error Message: ${err.message}`,
      err.filename ? `File: ${err.filename}` : '',
      err.lineno ? `Line: ${err.lineno}` : '',
      '',
      'Stack Trace:',
      err.stack || 'No stack trace available',
      '',
      'Please analyze this error and fix the code to resolve it.',
    ]
      .filter(Boolean)
      .join('\n')
    handleSendMessage(prompt)
    setRuntimeError(null)
  }

  const handleSelectFile = (path: string) => {
    setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]))
    if (path !== activeFilePath && !updatedFiles.has(path)) {
      setLoadingFileContent(true)
    }
    setActiveFilePath(path)
  }

  const handleCloseTab = (path: string) => {
    setOpenTabs((prev) => {
      const next = prev.filter((t) => t !== path)
      if (activeFilePath === path) {
        const idx = prev.indexOf(path)
        setActiveFilePath(next[Math.min(idx, next.length - 1)] || null)
      }
      return next
    })
  }

  const handleRename = async () => {
    if (!project) return
    const next = window.prompt('Rename project', project.name)?.trim()
    if (!next || next === project.name) return
    try {
      const updated = await api.updateProject(projectId, next)
      setProject((prev) => (prev ? { ...prev, name: updated.name } : prev))
      toast(`Renamed to "${updated.name}"`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to rename project')
    }
  }

  const handleDownload = async () => {
    try {
      const blob = await api.downloadProjectZip(projectId)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `project-${projectId}.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast('Download started')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to download ZIP')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this project permanently?')) return
    try {
      await api.deleteProject(projectId)
      toast('Project deleted')
      navigate(ROUTES.PROJECTS, { replace: true })
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete project')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--bg)]">
        <LovableHeart size={38} />
        <div className="flex items-center gap-2 text-[13.5px] text-[var(--ink-55)]">
          <Loader2 size={15} className="animate-spin" />
          Loading workspace…
        </div>
      </div>
    )
  }

  if (loadError || !project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] p-6 text-center">
        <LovableHeart size={40} />
        <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
          <AlertCircle size={20} />
        </div>
        <h1 className="mt-3 text-[22px] font-bold">Could not open project</h1>
        <p className="mt-1 max-w-md text-[13.5px] text-[var(--ink-55)]">
          {loadError || 'This project may have been deleted or you may not have access.'}
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="primary" onClick={loadProjectData}>
            <RefreshCw size={14} /> Retry
          </Button>
          <Button variant="secondary" onClick={() => navigate(ROUTES.PROJECTS)}>
            All Projects
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="workspace">
      <header className="ws-header">
        <div className="ws-header-left">
          <Tooltip content="Back to Home">
            <Link to={ROUTES.HOME} className="ws-home-btn" aria-label="Lovable Home">
              <LovableHeart size={22} />
            </Link>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="ws-project-trigger">
                <span
                  className="h-4 w-4 shrink-0 rounded"
                  style={buildGradientStyle(project.name)}
                />
                <span className="truncate">{project.name}</span>
                <ChevronDownIcon size={13} className="shrink-0 text-[var(--ink-55)]" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Project</DropdownMenuLabel>
              {!isViewer && (
                <DropdownMenuItem onSelect={handleRename}>
                  <Edit3 size={14} /> Rename project
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={handleDownload}>
                <Download size={14} /> Download ZIP
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to={ROUTES.PROJECTS} className="flex items-center gap-2">
                  <ProjectsIcon size={14} /> All Projects
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
                <SettingsIcon size={14} /> Settings &amp; API
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {!isViewer && (
                <DropdownMenuItem destructive onSelect={handleDelete}>
                  <Trash2 size={14} /> Delete project
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onSelect={() => {
                  logout()
                  navigate(ROUTES.LOGIN)
                }}
              >
                <LogOutIcon size={14} /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {project.role && (
            <span className="ws-badge-subtle uppercase tracking-wider">{project.role}</span>
          )}
        </div>

        <div className="ws-header-center">
          <div className="segmented" role="tablist" aria-label="Workspace view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'preview'}
              className={cn('segmented-btn', tab === 'preview' && 'active')}
              onClick={() => changeTab('preview')}
            >
              <EyeIcon size={13} /> Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'split'}
              className={cn('segmented-btn hidden md:inline-flex', tab === 'split' && 'active')}
              onClick={() => changeTab('split')}
            >
              <ColumnsIcon size={13} /> Split
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'code'}
              className={cn('segmented-btn', tab === 'code' && 'active')}
              onClick={() => changeTab('code')}
            >
              <CodeIcon size={13} /> Code
            </button>
          </div>
        </div>

        <div className="ws-header-right">
          {tab !== 'code' && (
            <div className="hidden items-center gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-0.5 sm:flex">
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
              <Tooltip content="Tablet">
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
              <Tooltip content="Mobile">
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

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShareOpen(true)}
            disabled={isViewer}
          >
            <Share2 size={13} /> Share
          </Button>

          {!isViewer && (
            <Button variant="publish" size="sm" onClick={handleDeploy} disabled={isDeploying}>
              {isDeploying ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <RocketIcon size={13} />
              )}
              {isDeploying ? 'Deploying…' : 'Publish'}
            </Button>
          )}
        </div>
      </header>

      <div className="ws-body">
        {/* Chat Panel */}
        <aside className="chat-panel" style={{ width: chatWidth }}>
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <LovableHeart size={30} />
                <h2 className="mt-3 text-[15px] font-semibold">Start building</h2>
                <p className="mt-1 max-w-[240px] text-[12.5px] text-[var(--ink-55)]">
                  Describe the feature, page, or change you want the backend AI to generate.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <BackendMessageBubble
                  key={msg.id}
                  message={msg}
                  onOpenFile={(path) => {
                    handleSelectFile(path)
                    if (tab === 'preview') changeTab('split')
                  }}
                />
              ))
            )}
            <div ref={endRef} />
          </div>

          <div className="chat-composer-wrap">
            <div className="chat-composer">
              <textarea
                className="chat-textarea"
                placeholder={
                  isViewer
                    ? 'You have view-only access to this project'
                    : 'Ask Lovable to build or modify your app…'
                }
                value={input}
                disabled={isStreaming || isViewer}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (input.trim() && !isStreaming && !isViewer) {
                      handleSendMessage(input)
                      setInput('')
                    }
                  }
                }}
                rows={2}
              />
              <div className="composer-toolbar">
                <span className="text-[11.5px] text-[var(--ink-40)]">
                  {isStreaming ? 'Streaming from Intelligence Service…' : 'API Gateway connected'}
                </span>
                <button
                  type="button"
                  className="composer-submit h-[30px] w-[30px]"
                  disabled={!input.trim() || isStreaming || isViewer}
                  onClick={() => {
                    handleSendMessage(input)
                    setInput('')
                  }}
                  aria-label="Send message"
                >
                  {isStreaming ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <ArrowUpIcon size={15} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </aside>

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

        {/* Main Panel */}
        <main className="ws-main">
          <div className="ws-main-split">
            {(tab === 'preview' || tab === 'split') && (
              <section className="ws-panel-frame relative">
                <div className="preview-toolbar">
                  <Tooltip content="Refresh preview">
                    <Button
                      variant="icon"
                      onClick={() => setRefreshKey((k) => k + 1)}
                      disabled={!previewUrl}
                      aria-label="Refresh preview"
                    >
                      <RefreshCw size={13} />
                    </Button>
                  </Tooltip>

                  <div className="preview-url-bar">
                    <Globe size={12} className="shrink-0 text-[var(--ink-40)]" />
                    <span className="truncate font-mono text-[11.5px] text-[var(--ink-70)]">
                      {previewUrl || "Click 'Run Preview' to deploy"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {previewUrl && (
                      <Tooltip content="Open preview in new tab">
                        <Button
                          variant="icon"
                          onClick={() => window.open(previewUrl, '_blank', 'noopener,noreferrer')}
                          aria-label="Open preview"
                        >
                          <ExternalLink size={13} />
                        </Button>
                      </Tooltip>
                    )}
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleDeploy}
                      disabled={isDeploying || isViewer}
                    >
                      {isDeploying ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Play size={12} />
                      )}
                      {isDeploying ? 'Deploying' : 'Run Preview'}
                    </Button>
                  </div>
                </div>

                <div className="preview-stage">
                  {previewUrl ? (
                    <div className={cn('preview-frame-shell', viewport)}>
                      <iframe
                        key={`${previewUrl}-${refreshKey}`}
                        src={previewUrl}
                        className="preview-iframe"
                        title={`${project.name} preview`}
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      />
                    </div>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink-40)]">
                        <Globe size={26} />
                      </div>
                      <h3 className="text-[15px] font-semibold text-[var(--ink)]">
                        No preview deployed yet
                      </h3>
                      <p className="mt-1 max-w-xs text-[12.5px] text-[var(--ink-55)]">
                        Run Preview to build and serve this project from your distributed workspace service.
                      </p>
                      {!isViewer && (
                        <Button
                          variant="primary"
                          size="sm"
                          className="mt-4"
                          onClick={handleDeploy}
                          disabled={isDeploying}
                        >
                          <Play size={12} /> Run Preview
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                <RuntimeErrorAlert
                  error={runtimeError}
                  onDismiss={() => setRuntimeError(null)}
                  onFix={handleFixError}
                />
              </section>
            )}

            {(tab === 'code' || tab === 'split') && (
              <section className="ws-panel-frame ide-shell">
                <div className="ide-layout">
                  <aside className="ide-sidebar">
                    <div className="ide-sidebar-header">
                      <span>Explorer</span>
                      <button
                        type="button"
                        onClick={loadFiles}
                        className="ide-action-btn h-6 w-6 justify-center p-0"
                        title="Refresh files"
                      >
                        <RefreshCw size={12} />
                      </button>
                    </div>
                    <BackendFileTree
                      nodes={files}
                      selectedPath={activeFilePath}
                      onSelectFile={handleSelectFile}
                      loading={loadingFiles}
                    />
                  </aside>

                  <div className="ide-main">
                    {openTabs.length > 0 && (
                      <div className="ide-tabbar" role="tablist" aria-label="Open files">
                        {openTabs.map((path) => {
                          const isActive = activeFilePath === path
                          return (
                            <div
                              key={path}
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => handleSelectFile(path)}
                              className={cn('ide-tab', isActive && 'active')}
                            >
                              <FileTypeIcon path={path} size={13} />
                              <span className="truncate">{path.split('/').pop()}</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleCloseTab(path)
                                }}
                                className="ide-tab-close"
                                aria-label={`Close ${path}`}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {loadingFileContent ? (
                      <div className="flex flex-1 items-center justify-center bg-[var(--ide-bg)] text-[var(--ide-muted)]">
                        <Loader2 size={18} className="animate-spin" />
                      </div>
                    ) : activeFilePath ? (
                      <SyntaxCodeView
                        path={activeFilePath}
                        code={displayedFileContent}
                        readOnly
                        onDownload={handleDownload}
                        className="flex-1 min-h-0"
                      />
                    ) : (
                      <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-[var(--ide-bg)] px-6 text-center text-[13px] text-[var(--ide-muted)]">
                        <FileCode2 size={28} className="opacity-40" />
                        <span>Select a file from the explorer to inspect its source code.</span>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      <ShareDialog
        projectId={projectId}
        open={shareOpen}
        onOpenChange={setShareOpen}
        canManage={!isViewer}
      />
    </div>
  )
}

const BackendMessageBubble: React.FC<{
  message: UiChatMessage
  onOpenFile: (path: string) => void
}> = ({ message, onOpenFile }) => {
  const parsedEvents = useStreamParser(message.content)
  const events =
    message.events && message.events.length > 0 ? message.events : parsedEvents

  if (message.role === 'user') {
    return (
      <div className="msg-user">
        <div className="whitespace-pre-wrap">{message.content}</div>
      </div>
    )
  }

  return (
    <div className="msg-assistant">
      {events.length === 0 && message.isStreaming && (
        <div className="flex items-center gap-2 text-[12.5px] text-[var(--ink-55)]">
          <Loader2 size={13} className="animate-spin" />
          <span>Thinking…</span>
        </div>
      )}

      {events.map((ev, idx) => {
        if (ev.type === 'THOUGHT') {
          return (
            <div
              key={idx}
              className="flex items-center gap-2 text-[12.5px] text-[var(--ink-55)]"
            >
              <Lightbulb size={13} className="shrink-0" />
              <span>{ev.content}</span>
            </div>
          )
        }
        if (ev.type === 'TOOL_LOG') {
          return (
            <div key={idx} className="action-row cursor-default">
              <span className="action-row-left">
                <Database size={13} className="text-[var(--ink-40)]" />
                <span className="action-verb">Read</span>
                <span className="action-file">{ev.metadata || ev.content}</span>
              </span>
            </div>
          )
        }
        if (ev.type === 'FILE_EDIT' && ev.filePath) {
          return (
            <button
              type="button"
              key={idx}
              className="action-row"
              onClick={() => onOpenFile(ev.filePath!)}
            >
              <span className="action-row-left">
                <CodeIcon size={13} className="action-tag-edit" />
                <span className="action-verb">
                  {message.isStreaming && idx === events.length - 1 ? 'Editing' : 'Edited'}
                </span>
                <span className="action-file">{ev.filePath}</span>
              </span>
              <span className="text-[11px] text-[var(--ink-40)]">View</span>
            </button>
          )
        }
        return (
          <div key={idx} className="markdown-message">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {ev.content}
            </ReactMarkdown>
          </div>
        )
      })}
    </div>
  )
}
