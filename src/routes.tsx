import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { CommunityPage } from './components/pages/CommunityPage'
import { RouteErrorPage } from './components/pages/RouteErrorPage'
import { HomePage } from './components/pages/HomePage'
import { LoginPage } from './components/pages/LoginPage'
import { NotFoundPage } from './components/pages/NotFoundPage'
import { PricingPage } from './components/pages/PricingPage'
import { ProjectsPage } from './components/pages/ProjectsPage'
import { SignupPage } from './components/pages/SignupPage'
import { WorkspacePage } from './components/pages/WorkspacePage'
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards'

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  PROJECTS: '/projects',
  PROJECT_DETAIL: (projectId: string | number) => `/projects/${projectId}`,
  PROJECT_TAB: (projectId: string | number, tab: 'preview' | 'split' | 'code') =>
    tab === 'preview' ? `/projects/${projectId}` : `/projects/${projectId}/${tab}`,
  COMMUNITY: '/community',
  PRICING: '/pricing',
  TEMPLATE_PREVIEW: (templateId: string) => `/templates/${templateId}`,
} as const

export const appRouter = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'dashboard', element: <HomePage /> },
      { path: 'community', element: <CommunityPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'templates/:projectId', element: <WorkspacePage /> },
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignupPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:projectId', element: <WorkspacePage /> },
          { path: 'projects/:projectId/:tab', element: <WorkspacePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
