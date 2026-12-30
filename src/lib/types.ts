export interface ApiUser {
  id: number
  username: string
  name: string
  plan?: unknown
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  projectId?: string
  user?: ApiUser
}

export interface SignupRequest {
  username: string
  name: string
  password: string
}

export interface AuthResponse {
  token: string
  user: ApiUser
}

export interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
}

export interface DeployResponse {
  previewUrl: string
}

export type BackendChatEventType = 'THOUGHT' | 'MESSAGE' | 'FILE_EDIT' | 'TOOL_LOG'

export interface BackendChatEvent {
  id?: number
  type: BackendChatEventType
  content: string
  metadata?: string
  filePath?: string
  sequenceOrder?: number
}

export interface BackendChatMessage {
  id: number
  role: 'USER' | 'ASSISTANT'
  content?: string
  events?: BackendChatEvent[]
  createdAt?: string
}

export type ProjectRole = 'OWNER' | 'EDITOR' | 'VIEWER'

export interface ProjectSummaryResponse {
  id: number
  name: string
  description?: string
  thumbnailUrl?: string
  role?: ProjectRole
  createdAt: string
}

export interface ProjectResponse {
  id: number
  name: string
  role?: ProjectRole
  createdAt: string
  updatedAt?: string
}

export interface ProjectMember {
  userId: number
  username: string
  name?: string
  role: ProjectRole
  invitedAt?: string
}

export interface RuntimeError {
  message: string
  source?: string
  lineno?: number
  colno?: number
  filename?: string
  stack?: string
}
