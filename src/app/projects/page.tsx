import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Download,
  Edit3,
  Loader2,
  MoreVertical,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { Navbar } from '../../components/Navbar'
import { useApp } from '../../context/AppContext'
import { api, ApiError, buildGradientStyle } from '../../lib/api'
import type { ProjectSummaryResponse } from '../../lib/types'
import { ROUTES } from '../routes'
import { PlusIcon, SearchIcon } from '../../components/Icons'
import { Button } from '../../components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu'
import { cn } from '../../lib/utils'

function roleBadgeClass(role?: ProjectSummaryResponse['role']) {
  if (role === 'OWNER') return 'border-indigo-200 bg-indigo-50 text-indigo-700'
  if (role === 'EDITOR') return 'border-amber-200 bg-amber-50 text-amber-700'
  return 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--ink-70)]'
}

export const ProjectsPage: React.FC = () => {
  const navigate = useNavigate()
  const { logout, showToast } = useApp()

  const [projects, setProjects] = useState<ProjectSummaryResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)

  // Rename dialog
  const [renameTarget, setRenameTarget] = useState<ProjectSummaryResponse | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [renaming, setRenaming] = useState(false)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getProjects()
      setProjects(data)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout()
        showToast('Session expired — please sign in again')
        navigate(ROUTES.LOGIN, { replace: true })
        return
      }
      setError(err instanceof Error ? err.message : 'Failed to load projects from API gateway')
    } finally {
      setLoading(false)
    }
  }, [logout, navigate, showToast])

  useEffect(() => {
    let cancelled = false
    api
      .getProjects()
      .then((data) => {
        if (!cancelled) {
          setProjects(data)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) {
          logout()
          showToast('Session expired — please sign in again')
          navigate(ROUTES.LOGIN, { replace: true })
          return
        }
        setError(err instanceof Error ? err.message : 'Failed to load projects from API gateway')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [logout, navigate, showToast])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    setCreating(true)
    try {
      const created = await api.createProject(trimmed)
      setProjects((prev) => [created, ...prev])
      setNewName('')
      setCreateOpen(false)
      showToast('Project created')
      navigate(ROUTES.PROJECT_DETAIL(created.id))
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create project')
    } finally {
      setCreating(false)
    }
  }

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!renameTarget || !renameValue.trim()) return
    setRenaming(true)
    try {
      const updated = await api.updateProject(renameTarget.id.toString(), renameValue.trim())
      setProjects((prev) =>
        prev.map((p) => (p.id === renameTarget.id ? { ...p, name: updated.name } : p))
      )
      setRenameTarget(null)
      showToast('Project renamed')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to rename project')
    } finally {
      setRenaming(false)
    }
  }

  const handleDelete = async (project: ProjectSummaryResponse) => {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return
    try {
      await api.deleteProject(project.id.toString())
      setProjects((prev) => prev.filter((p) => p.id !== project.id))
      showToast('Project deleted')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete project')
    }
  }

  const handleDownload = async (project: ProjectSummaryResponse) => {
    try {
      const blob = await api.downloadProjectZip(project.id.toString())
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `project-${project.id}.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      showToast('Download started')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to download project')
    }
  }

  const filtered = projects.filter(
    (p) =>
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="home-shell">
      <Navbar />
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-6 py-10">
        <div className="section-header">
          <div>
            <h1 className="section-title text-[28px]">Your Projects</h1>
            <p className="section-subtitle">
              Manage and launch your projects synced through the API gateway.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="search-box">
              <SearchIcon size={13} />
              <input
                placeholder="Search projects…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <PlusIcon size={14} /> New Project
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-[var(--ink-55)]">
            <Loader2 size={24} className="animate-spin" />
            <span className="text-[13.5px]">Loading projects…</span>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50/70 px-6 py-14 text-center">
            <AlertCircle size={24} className="mx-auto text-red-600" />
            <h2 className="mt-3 text-[17px] font-bold text-[var(--ink)]">Could not load projects</h2>
            <p className="mx-auto mt-1 max-w-md text-[13.5px] text-[var(--ink-70)]">{error}</p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <Button variant="primary" onClick={fetchProjects}>
                <RefreshCw size={14} /> Retry
              </Button>
              <Button variant="secondary" onClick={() => navigate(ROUTES.COMMUNITY)}>
                Browse templates
              </Button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-20 text-center">
            <h2 className="text-[18px] font-bold tracking-[-0.02em]">
              {projects.length === 0 ? 'No projects yet' : 'No matching projects'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-[13.5px] text-[var(--ink-55)]">
              Create your first project or start from a prompt on the home page.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                <PlusIcon size={14} /> Create project
              </Button>
              <Button variant="secondary" onClick={() => navigate(ROUTES.HOME)}>
                Start from prompt
              </Button>
            </div>
          </div>
        ) : (
          <div className="projects-grid">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="project-card cursor-pointer"
                onClick={() => navigate(ROUTES.PROJECT_DETAIL(project.id))}
              >
                <div className="project-thumb relative overflow-hidden">
                  {project.thumbnailUrl ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={project.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                      style={buildGradientStyle(project.name)}
                    />
                  )}
                  {project.role && (
                    <span
                      className={cn(
                        'thumb-category-pill border text-[10px] font-bold uppercase tracking-wider',
                        roleBadgeClass(project.role)
                      )}
                    >
                      {project.role}
                    </span>
                  )}
                </div>

                <div className="project-meta">
                  <div className="project-meta-left min-w-0">
                    <span
                      className="project-author-avatar shrink-0"
                      style={buildGradientStyle(project.name)}
                    >
                      {project.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="project-title-wrap min-w-0">
                      <div className="project-name truncate">{project.name}</div>
                      <div className="project-sub">
                        Created {new Date(project.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="Project actions"
                      >
                        <MoreVertical size={14} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem
                        onSelect={() => {
                          setRenameTarget(project)
                          setRenameValue(project.name)
                        }}
                      >
                        <Edit3 size={14} /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleDownload(project)}>
                        <Download size={14} /> Download ZIP
                      </DropdownMenuItem>
                      {project.role !== 'VIEWER' && (
                        <DropdownMenuItem destructive onSelect={() => handleDelete(project)}>
                          <Trash2 size={14} /> Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Create Project Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Give your project a name to create it in your backend workspace.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate}>
            <DialogBody>
              <div className="field">
                <label htmlFor="new-project-name">Project name</label>
                <input
                  id="new-project-name"
                  className="field-input"
                  placeholder="My Awesome App"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={creating || !newName.trim()}>
                {creating && <Loader2 size={14} className="animate-spin" />}
                Create Project
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Project Dialog */}
      <Dialog open={Boolean(renameTarget)} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Project</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRename}>
            <DialogBody>
              <div className="field">
                <label htmlFor="rename-project-name">New name</label>
                <input
                  id="rename-project-name"
                  className="field-input"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setRenameTarget(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={renaming || !renameValue.trim() || renameValue.trim() === renameTarget?.name}
              >
                {renaming && <Loader2 size={14} className="animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
