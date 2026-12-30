import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from './layout'
import { RouteErrorPage } from './error'
import { NotFoundPage } from './not-found'
import { HomePage } from './page'
import { LoginPage } from './login/page'
import { SignupPage } from './signup/page'
import { ProjectsPage } from './projects/page'
import { CommunityPage } from './community/page'
import { PricingPage } from './pricing/page'
import { WorkspacePage } from './projects/[projectId]/page'
import { ProtectedRoute, PublicOnlyRoute } from '../components/RouteGuards'

export const appRouter = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      // Public pages
      { index: true, element: <HomePage /> },
      { path: 'dashboard', element: <HomePage /> },
      { path: 'community', element: <CommunityPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'templates/:projectId', element: <WorkspacePage /> },

      // Guest-only auth pages (redirect signed-in users to /projects)
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignupPage /> },
        ],
      },

      // Protected application routes (matching project-companion)
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:projectId', element: <WorkspacePage /> },
          { path: 'projects/:projectId/:tab', element: <WorkspacePage /> },
        ],
      },

      // Catch-all 404
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
