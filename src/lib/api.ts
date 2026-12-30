import type {
  ApiUser,
  AuthResponse,
  BackendChatMessage,
  DeployResponse,
  FileNode,
  LoginCredentials,
  LoginResponse,
  ProjectMember,
  ProjectResponse,
  ProjectRole,
  ProjectSummaryResponse,
  SignupRequest,
} from './types'

const rawBaseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim()
export const API_BASE_URL = (
  rawBaseUrl || (import.meta.env.DEV ? 'http://localhost:8080' : 'http://api.ermapsh.in')
).replace(/\/+$/, '')

export const AUTH_TOKEN_KEY = 'auth_token'
export const USER_INFO_KEY = 'user_info'
export const PREVIEW_URL_KEY = 'preview_url'
export const OPEN_TABS_KEY = 'open_tabs'
export const ACTIVE_TAB_KEY = 'active_tab'

function normalizeToken(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null
  const cleaned = raw
    .trim()
    .replace(/^Bearer\s+/i, '')
    .replace(/^["']|["']$/g, '')
    .trim()
  if (!cleaned || cleaned === 'undefined' || cleaned === 'null') return null
  // Compact JWS (3 segments, 2 dots) or JWE (5 segments, 4 dots)
  const dotCount = (cleaned.match(/\./g) || []).length
  if (dotCount !== 2 && dotCount !== 4) return null
  return cleaned
}

export const getAuthToken = (): string | null => {
  try {
    const raw = localStorage.getItem(AUTH_TOKEN_KEY)
    const token = normalizeToken(raw)
    if (raw && !token) {
      // Auto-clean corrupted or literal "undefined"/"null" tokens
      localStorage.removeItem(AUTH_TOKEN_KEY)
      localStorage.removeItem(USER_INFO_KEY)
    }
    return token
  } catch {
    return null
  }
}

export const setAuthToken = (token: string): void => {
  const valid = normalizeToken(token)
  if (!valid) {
    throw new Error('Server returned an invalid JWT token.')
  }
  localStorage.setItem(AUTH_TOKEN_KEY, valid)
}

export const removeAuthToken = (): void => {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

export const isAuthenticated = (): boolean => Boolean(getAuthToken())

export const setUserInfo = (user: ApiUser): void => {
  localStorage.setItem(USER_INFO_KEY, JSON.stringify(user))
}

export const getUserInfo = (): ApiUser | null => {
  try {
    const raw = localStorage.getItem(USER_INFO_KEY)
    return raw ? (JSON.parse(raw) as ApiUser) : null
  } catch {
    return null
  }
}

export const removeUserInfo = (): void => {
  localStorage.removeItem(USER_INFO_KEY)
}

export const getProjectPreviewKey = (projectId: string) => `${PREVIEW_URL_KEY}_${projectId}`

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const text = await response.text()
    if (!text) return fallback
    try {
      const json = JSON.parse(text) as { message?: string; error?: string }
      return json.message || json.error || text
    } catch {
      return text
    }
  } catch {
    return fallback
  }
}

export function isBackendProjectId(projectId: string | undefined): boolean {
  if (!projectId) return false
  return !projectId.startsWith('tpl-') && !projectId.startsWith('proj-')
}

interface FilesApiResponse {
  files: { path: string }[]
}

function unwrapApiData<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    'data' in payload &&
    ('code' in payload || 'message' in payload || 'timestamp' in payload || 'httpStatus' in payload)
  ) {
    return (payload as { data: T }).data
  }
  return payload as T
}

function buildFileTree(paths: { path: string }[]): FileNode[] {
  const root: FileNode[] = []
  const nodeMap = new Map<string, FileNode>()
  const sortedPaths = [...paths].sort((a, b) => a.path.localeCompare(b.path))

  for (const { path } of sortedPaths) {
    const parts = path.split('/').filter(Boolean)
    let currentPath = ''

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const parentPath = currentPath
      currentPath = currentPath ? `${currentPath}/${part}` : part

      if (nodeMap.has(currentPath)) continue

      const isFile = i === parts.length - 1
      const node: FileNode = {
        name: part,
        path: currentPath,
        type: isFile ? 'file' : 'directory',
        children: isFile ? undefined : [],
      }

      nodeMap.set(currentPath, node)

      if (parentPath) {
        const parent = nodeMap.get(parentPath)
        parent?.children?.push(node)
      } else {
        root.push(node)
      }
    }
  }

  const sortNodes = (nodes: FileNode[]) => {
    nodes.sort((a, b) => {
      if (a.type === 'directory' && b.type === 'file') return -1
      if (a.type === 'file' && b.type === 'directory') return 1
      return a.name.localeCompare(b.name)
    })
    nodes.forEach((n) => {
      if (n.children) sortNodes(n.children)
    })
  }

  sortNodes(root)
  return root
}

export function buildGradientStyle(seed: string): { background: string } {
  const palettes = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  ]
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return { background: palettes[Math.abs(hash) % palettes.length] }
}

function extractTokenFromAuthBody(
  body: unknown,
  response: Response
): { token: string | null; user?: ApiUser; keys: string[] } {
  const headerToken = normalizeToken(response.headers.get('Authorization'))
  const record = body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  const keys = record ? Object.keys(record) : []

  const candidates: unknown[] = [
    record?.token,
    record?.accessToken,
    record?.access_token,
    record?.jwt,
    record?.jwtToken,
    headerToken,
  ]

  const nested =
    record?.data && typeof record.data === 'object'
      ? (record.data as Record<string, unknown>)
      : null
  if (nested) {
    candidates.push(
      nested.token,
      nested.accessToken,
      nested.access_token,
      nested.jwt,
      nested.jwtToken
    )
  }

  let token: string | null = null
  for (const c of candidates) {
    if (typeof c === 'string') {
      const normalized = normalizeToken(c)
      if (normalized) {
        token = normalized
        break
      }
    }
  }

  const userCandidate = (record?.user ?? nested?.user) as ApiUser | undefined
  return { token, user: userCandidate, keys }
}

export const api = {
  // ---------------- Account Service ----------------
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/account/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Login failed'), response.status)
    }
    const raw: unknown = await response.json()
    const { token, user, keys } = extractTokenFromAuthBody(raw, response)
    if (!token) {
      const detail = keys.length ? ` (received keys: ${keys.join(', ')})` : ''
      throw new ApiError(`Login succeeded but response did not include a valid JWT token${detail}.`, 500)
    }
    const record = raw && typeof raw === 'object' ? (raw as Partial<LoginResponse>) : {}
    return { ...record, token, user: user ?? record.user }
  },

  async signup(data: SignupRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/account/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Signup failed'), response.status)
    }
    const raw: unknown = await response.json()
    const { token, user, keys } = extractTokenFromAuthBody(raw, response)
    if (!token) {
      const detail = keys.length ? ` (received keys: ${keys.join(', ')})` : ''
      throw new ApiError(`Signup succeeded but response did not include a valid JWT token${detail}.`, 500)
    }
    const record = raw && typeof raw === 'object' ? (raw as Partial<AuthResponse>) : {}
    return { token, user: user ?? (record.user as ApiUser) }
  },

  // ---------------- Workspace Service ----------------
  async getProjects(): Promise<ProjectSummaryResponse[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects`, {
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to fetch projects'), response.status)
    }
    const raw: unknown = await response.json()
    const data = unwrapApiData<ProjectSummaryResponse[]>(raw)
    return Array.isArray(data) ? data : []
  },

  async createProject(name: string): Promise<ProjectSummaryResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ name }),
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to create project'), response.status)
    }
    const raw: unknown = await response.json()
    return unwrapApiData<ProjectSummaryResponse>(raw)
  },

  async getProject(id: string): Promise<ProjectResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${id}`, {
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to fetch project'), response.status)
    }
    const raw: unknown = await response.json()
    return unwrapApiData<ProjectResponse>(raw)
  },

  async updateProject(id: string, name: string): Promise<ProjectResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ name }),
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to update project'), response.status)
    }
    const raw: unknown = await response.json()
    return unwrapApiData<ProjectResponse>(raw)
  },

  async deleteProject(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to delete project'), response.status)
    }
  },

  async getFiles(projectId: string): Promise<FileNode[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${projectId}/files`, {
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to fetch files'), response.status)
    }
    const raw: unknown = await response.json()
    const unwrapped = unwrapApiData<FilesApiResponse | { path: string }[]>(raw)
    const fileList = Array.isArray(unwrapped)
      ? unwrapped
      : Array.isArray(unwrapped?.files)
        ? unwrapped.files
        : []
    return buildFileTree(fileList)
  },

  async getFileContent(projectId: string, path: string): Promise<string> {
    const encoded = encodeURIComponent(path)
    const response = await fetch(
      `${API_BASE_URL}/api/v1/workspace/projects/${projectId}/files/content?path=${encoded}`,
      { headers: { ...getAuthHeaders() } }
    )
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to fetch file content'), response.status)
    }
    const raw: unknown = await response.json()
    const unwrapped = unwrapApiData<{ content: string } | string>(raw)
    return typeof unwrapped === 'string' ? unwrapped : unwrapped?.content ?? ''
  },

  async downloadProjectZip(id: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${id}/files/download-zip`, {
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to download project'), response.status)
    }
    return response.blob()
  },

  async deploy(projectId: string): Promise<DeployResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${projectId}/deploy`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Deployment failed'), response.status)
    }
    const raw: unknown = await response.json()
    return unwrapApiData<DeployResponse>(raw)
  },

  async getProjectMembers(projectId: string): Promise<ProjectMember[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${projectId}/members`, {
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to fetch project members'), response.status)
    }
    const raw: unknown = await response.json()
    const data = unwrapApiData<ProjectMember[]>(raw)
    return Array.isArray(data) ? data : []
  },

  async inviteMember(projectId: string, username: string, role: ProjectRole): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/v1/workspace/projects/${projectId}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ username, role }),
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to invite member'), response.status)
    }
  },

  async updateMemberRole(projectId: string, userId: number, role: ProjectRole): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/workspace/projects/${projectId}/members/${userId}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ role }),
      }
    )
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to update member role'), response.status)
    }
  },

  async removeMember(projectId: string, userId: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/workspace/projects/${projectId}/members/${userId}`,
      {
        method: 'DELETE',
        headers: { ...getAuthHeaders() },
      }
    )
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to remove member'), response.status)
    }
  },

  // ---------------- Intelligence Service ----------------
  async getChatHistory(projectId: string): Promise<BackendChatMessage[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/intelligence/chat/projects/${projectId}`, {
      headers: { ...getAuthHeaders() },
    })
    if (!response.ok) {
      throw new ApiError(await readErrorMessage(response, 'Failed to fetch chat history'), response.status)
    }
    const raw: unknown = await response.json()
    const data = unwrapApiData<BackendChatMessage[]>(raw)
    return Array.isArray(data) ? data : []
  },

  streamChat(
    projectId: string,
    message: string,
    onChunk: (chunk: string) => void,
    onFile: (path: string, content: string) => void,
    onComplete: () => void,
    onError: (error: Error) => void
  ): () => void {
    const controller = new AbortController()

    fetch(`${API_BASE_URL}/api/v1/intelligence/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ message, projectId }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new ApiError(await readErrorMessage(response, 'Chat stream failed'), response.status)
        }
        const reader = response.body?.getReader()
        if (!reader) throw new Error('No stream reader available')

        const decoder = new TextDecoder()
        let sseBuffer = ''
        let fullBuffer = ''
        const emittedFiles = new Map<string, string>()

        const extractCompletedFiles = () => {
          const fileRegex = /<file\s+path="([^"]+)"[^>]*>([\s\S]*?)<\/file>/gi
          let match: RegExpExecArray | null
          while ((match = fileRegex.exec(fullBuffer)) !== null) {
            const [, path, fileContent] = match
            const cleaned = fileContent.trim()
            if (emittedFiles.get(path) !== cleaned) {
              emittedFiles.set(path, cleaned)
              onFile(path, cleaned)
            }
          }
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          sseBuffer += decoder.decode(value, { stream: true })
          const lines = sseBuffer.split('\n')
          sseBuffer = lines.pop() || ''

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed || !trimmed.startsWith('data:')) continue
            const dataStr = trimmed.slice(5).trim()
            if (!dataStr || dataStr === '[DONE]') continue

            try {
              const parsed = JSON.parse(dataStr) as { text?: string }
              if (typeof parsed.text === 'string') {
                onChunk(parsed.text)
                fullBuffer += parsed.text
                extractCompletedFiles()
              }
            } catch {
              // Ignore non-JSON heartbeat lines
            }
          }
        }

        extractCompletedFiles()
        onComplete()
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        onError(error instanceof Error ? error : new Error('Chat stream error'))
      })

    return () => controller.abort()
  },
}
