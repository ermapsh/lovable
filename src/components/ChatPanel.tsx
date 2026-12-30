import React, { useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '../types'
import {
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CodeIcon,
  MousePointerIcon,
  PaperclipIcon,
  SparklesIcon,
  UndoIcon,
  XIcon,
} from './Icons'
import { Button } from './ui/button'
import { Tooltip } from './ui/tooltip'
import { cn } from '../lib/utils'

interface ChatPanelProps {
  messages: ChatMessage[]
  isGenerating: boolean
  width: number
  inspectMode: boolean
  selectedElement: string | null
  onToggleInspect: () => void
  onClearSelectedElement: () => void
  onSend: (prompt: string, mode: 'build' | 'plan', attachments: string[]) => void
  onOpenFile: (path: string) => void
  onRestoreSnapshot: (snapshotId: string) => void
}

const SUGGESTIONS = [
  'Switch to emerald green theme',
  'Enable dark mode',
  'Add a pricing section',
  'Add an FAQ section',
  'Add testimonials',
  'Make the heading bigger',
]

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-[var(--bg-hover)] px-1 py-0.5 font-mono text-[11.5px] text-[var(--ink)]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <React.Fragment key={i}>{part}</React.Fragment>
  })
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  isGenerating,
  width,
  inspectMode,
  selectedElement,
  onToggleInspect,
  onClearSelectedElement,
  onSend,
  onOpenFile,
  onRestoreSnapshot,
}) => {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<'build' | 'plan'>('build')
  const [attachments, setAttachments] = useState<string[]>([])
  const [openThoughts, setOpenThoughts] = useState<Record<string, boolean>>({})
  const endRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isGenerating])

  const submit = () => {
    const trimmed = input.trim()
    if (!trimmed || isGenerating) return
    onSend(trimmed, mode, attachments)
    setInput('')
    setAttachments([])
  }

  return (
    <aside className="chat-panel" style={{ width }}>
      <div className="chat-messages">
        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="msg-user">
                {msg.selectedElement && (
                  <div className="msg-user-context">
                    <MousePointerIcon size={11} /> {msg.selectedElement}
                  </div>
                )}
                <div>{msg.content}</div>
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {msg.attachments.map((att) => (
                      <span key={att} className="attachment-chip text-[11px]">
                        {att}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          const thoughtOpen = !!openThoughts[msg.id]
          return (
            <div key={msg.id} className="msg-assistant">
              {msg.thought && (
                <div>
                  <button
                    type="button"
                    className="msg-thought-toggle"
                    onClick={() =>
                      setOpenThoughts((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                    }
                  >
                    {thoughtOpen ? <ChevronDownIcon size={13} /> : <ChevronRightIcon size={13} />}
                    <span>Thought for {msg.thoughtDuration || 2}s</span>
                  </button>
                  {thoughtOpen && <div className="msg-thought-body mt-1.5">{msg.thought}</div>}
                </div>
              )}

              {msg.actions && msg.actions.length > 0 && (
                <div className="msg-actions">
                  {msg.actions.map((act, idx) => (
                    <button
                      type="button"
                      key={`${act.path}-${idx}`}
                      className="action-row"
                      onClick={() => onOpenFile(act.path)}
                    >
                      <span className="action-row-left">
                        <CodeIcon
                          size={13}
                          className={
                            act.type === 'create'
                              ? 'action-tag-create'
                              : act.type === 'edit'
                                ? 'action-tag-edit'
                                : 'text-[var(--ink-40)]'
                          }
                        />
                        <span className="action-verb">
                          {act.type === 'create'
                            ? 'Created'
                            : act.type === 'edit'
                              ? 'Edited'
                              : act.type === 'delete'
                                ? 'Removed'
                                : 'Read'}
                        </span>
                        <span className="action-file">{act.path}</span>
                      </span>
                      <span className="text-[11px] text-[var(--ink-40)]">View</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="whitespace-pre-wrap">{renderFormattedText(msg.content)}</div>

              {msg.snapshotId && (
                <div className="msg-footer">
                  <button
                    type="button"
                    className="restore-btn"
                    onClick={() => onRestoreSnapshot(msg.snapshotId!)}
                  >
                    <UndoIcon size={11} /> Restore
                  </button>
                  <span className="text-[11px] text-[var(--ink-40)]">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              )}
            </div>
          )
        })}

        {isGenerating && (
          <div className="msg-assistant">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--ink-55)]">
              <div className="streaming-dots">
                <span />
                <span />
                <span />
              </div>
              <span>{mode === 'plan' ? 'Drafting plan…' : 'Editing files & updating preview…'}</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="chat-suggestions">
        {SUGGESTIONS.map((s) => (
          <button
            type="button"
            key={s}
            className="chat-suggestion-chip"
            onClick={() => setInput(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="chat-composer-wrap">
        <div className="chat-composer">
          {selectedElement && (
            <div className="selected-element-pill">
              <MousePointerIcon size={11} />
              <span className="max-w-[220px] truncate">{selectedElement}</span>
              <button type="button" onClick={onClearSelectedElement} aria-label="Clear selection">
                <XIcon size={12} />
              </button>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="composer-attachments">
              {attachments.map((file) => (
                <span key={file} className="attachment-chip">
                  {file}
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((a) => a !== file))}
                    aria-label="Remove attachment"
                  >
                    <XIcon size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <textarea
            className="chat-textarea"
            placeholder={
              mode === 'plan'
                ? 'Ask Lovable to plan a feature…'
                : 'Ask Lovable to change anything…'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            rows={2}
          />

          <div className="composer-toolbar">
            <div className="composer-tools-left">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                multiple
                onChange={(e) => {
                  const names = Array.from(e.target.files || []).map((f) => f.name)
                  if (names.length) setAttachments((prev) => [...prev, ...names])
                  e.target.value = ''
                }}
              />
              <Tooltip content="Attach reference file" side="top">
                <Button variant="icon" onClick={() => fileInputRef.current?.click()} aria-label="Attach">
                  <PaperclipIcon size={14} />
                </Button>
              </Tooltip>
              <Tooltip content={inspectMode ? 'Exit element picker' : 'Select element in preview'} side="top">
                <Button
                  variant="icon"
                  active={inspectMode}
                  onClick={onToggleInspect}
                  aria-label="Select element"
                >
                  <MousePointerIcon size={14} />
                </Button>
              </Tooltip>
            </div>

            <div className="composer-tools-right">
              <button
                type="button"
                className={cn('pill-btn h-[28px] text-[12px]', mode === 'plan' && 'active')}
                onClick={() => setMode((m) => (m === 'build' ? 'plan' : 'build'))}
              >
                <SparklesIcon size={12} />
                {mode === 'plan' ? 'Plan' : 'Build'}
              </button>
              <button
                type="button"
                className="composer-submit w-[30px] h-[30px]"
                disabled={!input.trim() || isGenerating}
                onClick={submit}
                aria-label="Send prompt"
              >
                <ArrowUpIcon size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
