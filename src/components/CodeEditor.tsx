import React, { useState } from 'react'
import type { ProjectFile } from '../types'
import { PlusIcon, TrashIcon } from './Icons'
import { FileTypeIcon } from './FileTypeIcon'
import { SyntaxCodeView } from './SyntaxCodeView'
import { cn } from '../lib/utils'
import { downloadTextFile } from '../utils/previewCompiler'

interface CodeEditorProps {
  files: ProjectFile[]
  activePath: string
  onSelectPath: (path: string) => void
  onChangeFile: (path: string, content: string) => void
  onAddFile: (path: string, language: ProjectFile['language']) => void
  onDeleteFile: (path: string) => void
}

function inferLang(name: string): ProjectFile['language'] {
  const lower = name.toLowerCase()
  if (lower.endsWith('.css')) return 'css'
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) return 'js'
  if (lower.endsWith('.json')) return 'json'
  if (lower.endsWith('.md')) return 'md'
  return 'html'
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  files,
  activePath,
  onSelectPath,
  onChangeFile,
  onAddFile,
  onDeleteFile,
}) => {
  const activeFile = files.find((f) => f.path === activePath) || files[0]
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    onAddFile(trimmed, inferLang(trimmed))
    onSelectPath(trimmed)
    setNewName('')
    setAdding(false)
  }

  return (
    <section className="ws-panel-frame ide-shell">
      <div className="ide-layout">
        <aside className="ide-sidebar">
          <div className="ide-sidebar-header">
            <span>Explorer</span>
            <button
              type="button"
              onClick={() => setAdding((a) => !a)}
              className="ide-action-btn h-6 w-6 justify-center p-0"
              title="New file"
            >
              <PlusIcon size={13} />
            </button>
          </div>
          <div className="ide-tree-list">
            {adding && (
              <form onSubmit={handleCreate} className="mb-1 px-1">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onBlur={() => !newName.trim() && setAdding(false)}
                  placeholder="utils.js"
                  className="w-full rounded border border-[var(--ide-border-strong)] bg-[var(--ide-bg)] px-2 py-1 font-mono text-[11.5px] text-[var(--ide-fg)] outline-none"
                />
              </form>
            )}
            {files.map((f) => (
              <div
                key={f.path}
                className={cn('ide-tree-item justify-between', activeFile?.path === f.path && 'active')}
                onClick={() => onSelectPath(f.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectPath(f.path)}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FileTypeIcon path={f.path} size={13} />
                  <span className="truncate">{f.path}</span>
                </span>
                {files.length > 1 && f.path !== 'index.html' && (
                  <button
                    type="button"
                    className="file-delete-btn"
                    aria-label={`Delete ${f.path}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteFile(f.path)
                      if (activePath === f.path) onSelectPath('index.html')
                    }}
                  >
                    <TrashIcon size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </aside>

        <div className="ide-main">
          {activeFile && (
            <SyntaxCodeView
              path={activeFile.path}
              code={activeFile.content}
              onChange={(next) => onChangeFile(activeFile.path, next)}
              onDownload={() => downloadTextFile(activeFile.path, activeFile.content)}
              className="flex-1 min-h-0"
            />
          )}
        </div>
      </div>
    </section>
  )
}
