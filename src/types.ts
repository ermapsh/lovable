export type FileLanguage = 'html' | 'css' | 'js' | 'json' | 'md'

export interface ProjectFile {
  path: string
  content: string
  language: FileLanguage
}

export interface ProjectSnapshot {
  id: string
  label: string
  timestamp: number
  files: ProjectFile[]
}

export interface ChatAction {
  type: 'read' | 'edit' | 'create' | 'delete'
  path: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  mode?: 'build' | 'plan'
  thought?: string
  thoughtDuration?: number
  actions?: ChatAction[]
  snapshotId?: string
  selectedElement?: string
  attachments?: string[]
  isStreaming?: boolean
}

export type ProjectCategory =
  | 'All'
  | 'SaaS'
  | 'Dashboards'
  | 'Productivity'
  | 'E-commerce'
  | 'Portfolios'

export interface Project {
  id: string
  name: string
  description: string
  prompt: string
  category: Exclude<ProjectCategory, 'All'>
  visibility: 'public' | 'private'
  author: string
  authorInitials: string
  remixes: number
  accent: string
  gradient: string
  createdAt: number
  updatedAt: number
  publishedUrl?: string
  files: ProjectFile[]
  messages: ChatMessage[]
  snapshots: ProjectSnapshot[]
}

export interface ConsoleLogEntry {
  id: string
  level: 'log' | 'info' | 'warn' | 'error'
  text: string
  timestamp: number
}

export interface UserSettings {
  apiProvider: 'builtin' | 'openai' | 'anthropic' | 'gemini'
  apiKey: string
  model: string
  displayName: string
  signedIn: boolean
}

export type ViewportSize = 'desktop' | 'tablet' | 'mobile'
export type WorkspaceTab = 'preview' | 'code' | 'split'
