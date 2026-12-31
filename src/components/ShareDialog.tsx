import React, { useCallback, useEffect, useState } from 'react'
import { Loader2, Users } from 'lucide-react'
import { api } from '../lib/api'
import type { ProjectMember, ProjectRole } from '../lib/types'
import { useApp } from '../context/AppContext'
import { Button } from './ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import { toast } from 'sonner'

interface ShareDialogProps {
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  canManage?: boolean
}

export const ShareDialog: React.FC<ShareDialogProps> = ({
  projectId,
  open,
  onOpenChange,
  canManage = true,
}) => {
  const { authUser } = useApp()
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [loading, setLoading] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<ProjectRole>('EDITOR')
  const [inviting, setInviting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadMembers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getProjectMembers(projectId)
      setMembers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load members')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    api
      .getProjectMembers(projectId)
      .then((data) => {
        if (!cancelled) {
          setMembers(data)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load members')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, projectId])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    const username = inviteEmail.trim()
    if (!username) return
    setInviting(true)
    setError(null)
    try {
      await api.inviteMember(projectId, username, inviteRole)
      toast(`Invited ${username}`)
      setInviteEmail('')
      await loadMembers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to invite member')
    } finally {
      setInviting(false)
    }
  }

  const handleRoleChange = async (userId: number, role: ProjectRole) => {
    try {
      await api.updateMemberRole(projectId, userId, role)
      setMembers((prev) => prev.map((m) => (m.userId === userId ? { ...m, role } : m)))
      toast('Member role updated')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role')
    }
  }

  const handleRemove = async (userId: number) => {
    try {
      await api.removeMember(projectId, userId)
      setMembers((prev) => prev.filter((m) => m.userId !== userId))
      toast('Member removed')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove member')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users size={16} /> Share project
          </DialogTitle>
          <DialogDescription>
            Invite collaborators by email or username and manage their workspace access.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {error && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {error}
            </div>
          )}

          {canManage && (
            <form onSubmit={handleInvite} className="mb-4 flex flex-col gap-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Email or username"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="field-input flex-1"
                  disabled={inviting}
                />
                <Button type="submit" variant="primary" disabled={!inviteEmail.trim() || inviting}>
                  {inviting ? <Loader2 size={14} className="animate-spin" /> : 'Invite'}
                </Button>
              </div>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as ProjectRole)}
                className="field-select"
                aria-label="Invite role"
              >
                <option value="VIEWER">Can view</option>
                <option value="EDITOR">Can edit</option>
                <option value="OWNER">Owner</option>
              </select>
            </form>
          )}

          <div className="space-y-2">
            <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-40)]">
              People with access
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-6 text-[var(--ink-55)]">
                <Loader2 size={16} className="animate-spin" />
              </div>
            ) : members.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2.5">
                <span className="avatar-circle h-8 w-8 text-[11px]">
                  {(authUser?.name || authUser?.username || 'ME').slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium">
                    {authUser?.name || 'You'}
                  </div>
                  <div className="truncate text-[11.5px] text-[var(--ink-55)]">
                    {authUser?.username || 'Project owner'}
                  </div>
                </div>
                <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-70)]">
                  OWNER
                </span>
              </div>
            ) : (
              <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
                {members.map((member) => {
                  const initials = (member.name || member.username || 'U')
                    .split(/\s+/)
                    .map((s) => s[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                  return (
                    <div
                      key={member.userId}
                      className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2"
                    >
                      <span className="avatar-circle h-8 w-8 shrink-0 text-[11px]">
                        {initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium">
                          {member.name || member.username}
                        </div>
                        <div className="truncate text-[11.5px] text-[var(--ink-55)]">
                          {member.username}
                        </div>
                      </div>
                      {member.role === 'OWNER' || !canManage ? (
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-70)]">
                          {member.role}
                        </span>
                      ) : (
                        <select
                          className="field-select h-8 w-[108px] px-2 py-0 text-[12px]"
                          value={member.role}
                          onChange={(e) => {
                            if (e.target.value === 'REMOVE') {
                              handleRemove(member.userId)
                            } else {
                              handleRoleChange(member.userId, e.target.value as ProjectRole)
                            }
                          }}
                        >
                          <option value="EDITOR">Can edit</option>
                          <option value="VIEWER">Can view</option>
                          <option value="REMOVE">Remove</option>
                        </select>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
