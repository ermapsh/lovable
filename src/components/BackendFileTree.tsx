
import React, { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  Loader2,
} from 'lucide-react'

import type { FileNode } from '../lib/types'
import { cn } from '../lib/utils'

interface BackendFileTreeProps {
  nodes: FileNode[]
  selectedPath: string | null
  onSelectFile: (path: string) => void
  loading?: boolean
}

export const BackendFileTree: React.FC<BackendFileTreeProps> = ({
  nodes,
  selectedPath,
  onSelectFile,
  loading,
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 text-zinc-500 dark:text-zinc-400">
        <Loader2 size={16} className="animate-spin" />
      </div>
    )
  }

  if (nodes.length === 0) {
    return (
      <div className="px-3 py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
        No files yet. Send a prompt to generate your app.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5">
      {nodes.map((node) => (
        <TreeRow
          key={node.path}
          node={node}
          depth={0}
          selectedPath={selectedPath}
          onSelectFile={onSelectFile}
        />
      ))}
    </div>
  )
}

const TreeRow: React.FC<{
  node: FileNode
  depth: number
  selectedPath: string | null
  onSelectFile: (path: string) => void
}> = ({ node, depth, selectedPath, onSelectFile }) => {
  const [open, setOpen] = useState(
    depth < 2 || node.name === 'src' || node.name === 'pages'
  )

  const baseClass = cn(
    'flex w-full items-center rounded-md py-1.5 pr-2 text-left',
    'text-xs transition-colors duration-150',
    'hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
  )

  if (node.type === 'directory') {
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          style={{ paddingLeft: `${8 + depth * 12}px` }}
          className={baseClass}
          aria-expanded={open}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {open ? (
              <ChevronDown
                size={13}
                className="shrink-0 text-zinc-500 dark:text-zinc-400"
              />
            ) : (
              <ChevronRight
                size={13}
                className="shrink-0 text-zinc-500 dark:text-zinc-400"
              />
            )}

            {open ? (
              <FolderOpen
                size={14}
                className="shrink-0 text-amber-600 dark:text-amber-400"
              />
            ) : (
              <Folder
                size={14}
                className="shrink-0 text-amber-600 dark:text-amber-400"
              />
            )}

            <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
              {node.name}
            </span>
          </span>
        </button>

        {open &&
          node.children?.map((child) => (
            <TreeRow
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelectFile={onSelectFile}
            />
          ))}
      </div>
    )
  }

  const isSelected = selectedPath === node.path

  return (
    <button
      type="button"
      onClick={() => onSelectFile(node.path)}
      style={{ paddingLeft: `${22 + depth * 12}px` }}
      className={cn(
        baseClass,
        isSelected
          ? 'bg-blue-100 text-blue-900 hover:bg-blue-100 dark:bg-blue-500/20 dark:text-blue-300 dark:hover:bg-blue-500/25'
          : 'text-zinc-700 dark:text-zinc-300'
      )}
      aria-current={isSelected ? 'true' : undefined}
    >
      <span className="flex min-w-0 items-center gap-2">
        <FileCode2
          size={14}
          className="shrink-0 text-sky-600 dark:text-sky-400"
        />

        <span className="truncate">
          {node.name}
        </span>
      </span>
    </button>
  )
}
