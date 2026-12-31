import { RouterProvider } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { appRouter } from './routes'

export const App = () => {
  return (
    <AppProvider>
      <RouterProvider router={appRouter} />
    </AppProvider>
  )
}
