import React from 'react'
import { Outlet } from 'react-router-dom'
import { AuthModal, SettingsModal } from './Modals'
import { TooltipProvider } from './ui/tooltip'
import { Toaster } from 'sonner'

export const AppLayout: React.FC = () => {
  return (
    <TooltipProvider>
      <Outlet />
      <AuthModal />
      <SettingsModal />

      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={3000}
        theme="system"
      />
    </TooltipProvider>
  )
}
