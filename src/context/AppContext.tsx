import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Project, ProjectFile, ProjectSnapshot, UserSettings } from '../types'
import type { ApiUser } from '../lib/types'
import {
  getUserInfo,
  isAuthenticated,
  removeAuthToken,
  removeUserInfo,
  setAuthToken,
  setUserInfo,
} from '../lib/api'
import { COMMUNITY_TEMPLATES } from '../data/templates'
import { createProjectFromPrompt } from '../data/generator'

const PROJECTS_STORAGE_KEY = 'lovable_clone_projects_v1'
const SETTINGS_STORAGE_KEY = 'lovable_clone_settings_v1'

const DEFAULT_SETTINGS: UserSettings = {
  apiProvider: 'builtin',
  apiKey: '',
  model: 'gpt-4o-mini',
  displayName: 'Builder',
  signedIn: false,
}

interface AppContextValue {
  projects: Project[]
  templates: Project[]
  settings: UserSettings
  authUser: ApiUser | null
  isAuth: boolean
  toastMessage: string | null
  authOpen: boolean
  settingsOpen: boolean
  setAuthOpen: (open: boolean) => void
  setSettingsOpen: (open: boolean) => void
  loginSuccess: (token: string, user?: ApiUser) => void
  logout: () => void
  showToast: (msg: string) => void
  getProjectById: (id: string) => Project | undefined
  createProject: (prompt: string, visibility?: 'public' | 'private') => Project
  remixTemplate: (template: Project) => Project
  updateProject: (id: string, updater: (p: Project) => Project) => void
  renameProject: (id: string, name: string) => void
  duplicateProject: (id: string) => Project | undefined
  deleteProject: (id: string) => void
  restoreSnapshot: (projectId: string, snapshotId: string) => void
  updateFile: (projectId: string, path: string, content: string) => void
  addFile: (projectId: string, path: string, language: ProjectFile['language']) => void
  deleteFile: (projectId: string, path: string) => void
  updateSettings: (patch: Partial<UserSettings>) => void
}

const AppContext = createContext<AppContextValue | null>(null)

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadSettings(): UserSettings {
  const user = getUserInfo()
  const authed = isAuthenticated()
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<UserSettings>) : {}
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      signedIn: authed,
      displayName: user?.name || user?.username || parsed.displayName || 'Builder',
    }
  } catch {
    return {
      ...DEFAULT_SETTINGS,
      signedIn: authed,
      displayName: user?.name || user?.username || 'Builder',
    }
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(loadProjects)
  const [settings, setSettings] = useState<UserSettings>(loadSettings)
  const [authUser, setAuthUser] = useState<ApiUser | null>(() => (isAuthenticated() ? getUserInfo() : null))
  const [isAuth, setIsAuth] = useState<boolean>(() => isAuthenticated())
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const onStorage = () => {
      const authed = isAuthenticated()
      const user = authed ? getUserInfo() : null
      setIsAuth(authed)
      setAuthUser(user)
      setSettings((prev) => ({
        ...prev,
        signedIn: authed,
        displayName: user?.name || user?.username || prev.displayName,
      }))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const loginSuccess = useCallback((token: string, user?: ApiUser) => {
    setAuthToken(token)
    if (user) {
      setUserInfo(user)
      setAuthUser(user)
    } else {
      setAuthUser(getUserInfo())
    }
    setIsAuth(true)
    setSettings((prev) => ({
      ...prev,
      signedIn: true,
      displayName: user?.name || user?.username || prev.displayName || 'Builder',
    }))
  }, [])

  const logout = useCallback(() => {
    removeAuthToken()
    removeUserInfo()
    setAuthUser(null)
    setIsAuth(false)
    setSettings((prev) => ({ ...prev, signedIn: false }))
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects))
    } catch {
      // Ignore quota errors
    }
  }, [projects])

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Ignore quota errors
    }
  }, [settings])

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
  }, [])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const getProjectById = useCallback(
    (id: string) => projects.find((p) => p.id === id) || COMMUNITY_TEMPLATES.find((t) => t.id === id),
    [projects]
  )

  const createProject = useCallback((prompt: string, visibility: 'public' | 'private' = 'public') => {
    const proj = createProjectFromPrompt(prompt, visibility)
    setProjects((prev) => [proj, ...prev])
    return proj
  }, [])

  const remixTemplate = useCallback(
    (template: Project) => {
      const now = Date.now()
      const snapId = 'snap-remix-' + now
      const clonedFiles = template.files.map((f) => ({ ...f }))
      const remixed: Project = {
        ...template,
        id: 'proj-' + now + '-' + Math.random().toString(36).slice(2, 6),
        name: `${template.name} (Remix)`,
        author: settings.displayName || 'You',
        authorInitials: (settings.displayName || 'YO')
          .split(' ')
          .map((s) => s[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        remixes: 0,
        createdAt: now,
        updatedAt: now,
        publishedUrl: undefined,
        files: clonedFiles,
        messages: [
          {
            id: 'msg-remix-' + now,
            role: 'assistant',
            content: `Remixed **${template.name}** into your workspace. Everything is live and ready to customize — try changing colors, adding sections, or editing the source code directly.`,
            timestamp: now,
            actions: clonedFiles.map((f) => ({ type: 'create', path: f.path })),
            snapshotId: snapId,
          },
        ],
        snapshots: [{ id: snapId, label: `Remixed from ${template.name}`, timestamp: now, files: clonedFiles }],
      }
      setProjects((prev) => [remixed, ...prev])
      showToast(`Remixed "${template.name}" into your projects`)
      return remixed
    },
    [settings.displayName, showToast]
  )

  const updateProject = useCallback((id: string, updater: (p: Project) => Project) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === id)
      if (!exists) {
        const tpl = COMMUNITY_TEMPLATES.find((t) => t.id === id)
        if (!tpl) return prev
        const forked = updater({
          ...tpl,
          author: 'You',
          authorInitials: 'YO',
          files: tpl.files.map((f) => ({ ...f })),
          messages: [...tpl.messages],
          snapshots: [...tpl.snapshots],
        })
        return [forked, ...prev]
      }
      return prev.map((p) => (p.id === id ? updater(p) : p))
    })
  }, [])

  const renameProject = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim()
      if (!trimmed) return
      updateProject(id, (p) => ({ ...p, name: trimmed, updatedAt: Date.now() }))
      showToast(`Renamed to "${trimmed}"`)
    },
    [updateProject, showToast]
  )

  const duplicateProject = useCallback(
    (id: string) => {
      const src = getProjectById(id)
      if (!src) return undefined
      const now = Date.now()
      const copy: Project = {
        ...src,
        id: 'proj-' + now + '-' + Math.random().toString(36).slice(2, 6),
        name: `${src.name} Copy`,
        createdAt: now,
        updatedAt: now,
        publishedUrl: undefined,
        files: src.files.map((f) => ({ ...f })),
        messages: [...src.messages],
        snapshots: src.snapshots.map((s) => ({ ...s, files: s.files.map((f) => ({ ...f })) })),
      }
      setProjects((prev) => [copy, ...prev])
      showToast(`Duplicated "${src.name}"`)
      return copy
    },
    [getProjectById, showToast]
  )

  const deleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== id))
      showToast('Project deleted')
    },
    [showToast]
  )

  const restoreSnapshot = useCallback(
    (projectId: string, snapshotId: string) => {
      updateProject(projectId, (p) => {
        const snap: ProjectSnapshot | undefined = p.snapshots.find((s) => s.id === snapshotId)
        if (!snap) return p
        return {
          ...p,
          updatedAt: Date.now(),
          files: snap.files.map((f) => ({ ...f })),
        }
      })
      showToast('Restored project snapshot')
    },
    [updateProject, showToast]
  )

  const updateFile = useCallback(
    (projectId: string, path: string, content: string) => {
      updateProject(projectId, (p) => ({
        ...p,
        updatedAt: Date.now(),
        files: p.files.map((f) => (f.path === path ? { ...f, content } : f)),
      }))
    },
    [updateProject]
  )

  const addFile = useCallback(
    (projectId: string, path: string, language: ProjectFile['language']) => {
      const clean = path.trim()
      if (!clean) return
      updateProject(projectId, (p) => {
        if (p.files.some((f) => f.path === clean)) return p
        const starter =
          language === 'css'
            ? `/* ${clean} */\n`
            : language === 'js'
              ? `// ${clean}\nconsole.log('${clean} loaded');\n`
              : language === 'html'
                ? `<!-- ${clean} -->\n`
                : ''
        return {
          ...p,
          updatedAt: Date.now(),
          files: [...p.files, { path: clean, language, content: starter }],
        }
      })
      showToast(`Created ${clean}`)
    },
    [updateProject, showToast]
  )

  const deleteFile = useCallback(
    (projectId: string, path: string) => {
      updateProject(projectId, (p) => ({
        ...p,
        updatedAt: Date.now(),
        files: p.files.filter((f) => f.path !== path),
      }))
      showToast(`Removed ${path}`)
    },
    [updateProject, showToast]
  )

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const value = useMemo(
    () => ({
      projects,
      templates: COMMUNITY_TEMPLATES,
      settings,
      authUser,
      isAuth,
      toastMessage,
      authOpen,
      settingsOpen,
      setAuthOpen,
      setSettingsOpen,
      loginSuccess,
      logout,
      showToast,
      getProjectById,
      createProject,
      remixTemplate,
      updateProject,
      renameProject,
      duplicateProject,
      deleteProject,
      restoreSnapshot,
      updateFile,
      addFile,
      deleteFile,
      updateSettings,
    }),
    [
      projects,
      settings,
      authUser,
      isAuth,
      toastMessage,
      authOpen,
      settingsOpen,
      loginSuccess,
      logout,
      showToast,
      getProjectById,
      createProject,
      remixTemplate,
      updateProject,
      renameProject,
      duplicateProject,
      deleteProject,
      restoreSnapshot,
      updateFile,
      addFile,
      deleteFile,
      updateSettings,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
