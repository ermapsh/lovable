import React from 'react'
import { Outlet } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { AuthModal, SettingsModal } from '../components/Modals'
import { TooltipProvider } from '../components/ui/tooltip'
import { CheckIcon } from '../components/Icons'

export const RootLayout: React.FC = () => {
  const { toastMessage } = useApp()

  return (
    <TooltipProvider>
      <Outlet />
      <AuthModal />
      <SettingsModal />
      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <CheckIcon size={14} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </TooltipProvider>
  )
}
