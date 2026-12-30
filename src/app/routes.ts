export type WorkspaceRouteTab = 'preview' | 'split' | 'code'

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  PROJECTS: '/projects',
  PROJECT_DETAIL: (projectId: string | number) => `/projects/${projectId}`,
  PROJECT_TAB: (projectId: string | number, tab: WorkspaceRouteTab) =>
    tab === 'preview' ? `/projects/${projectId}` : `/projects/${projectId}/${tab}`,
  COMMUNITY: '/community',
  PRICING: '/pricing',
  TEMPLATE_PREVIEW: (templateId: string) => `/templates/${templateId}`,
} as const
