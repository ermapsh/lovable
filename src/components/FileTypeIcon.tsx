import React from 'react'
import {
  Braces,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Settings2,
  Terminal,
} from 'lucide-react'

interface FileTypeIconProps {
  path: string
  size?: number
}

export const FileTypeIcon: React.FC<FileTypeIconProps> = ({ path, size = 14 }) => {
  const lower = path.toLowerCase()
  const base = lower.split('/').pop() || lower

  if (base.endsWith('.tsx') || base.endsWith('.jsx')) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center text-sky-400"
        style={{ width: size + 1, height: size + 1 }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
        </svg>
      </span>
    )
  }

  if (base.endsWith('.ts') || base.endsWith('.mts') || base.endsWith('.cts')) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-[3px] bg-blue-500/20 font-mono text-[8px] font-extrabold leading-none text-blue-400"
        style={{ width: size + 1, height: size + 1 }}
        aria-hidden="true"
      >
        TS
      </span>
    )
  }

  if (base.endsWith('.js') || base.endsWith('.mjs') || base.endsWith('.cjs')) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-[3px] bg-amber-400/20 font-mono text-[8px] font-extrabold leading-none text-amber-400"
        style={{ width: size + 1, height: size + 1 }}
        aria-hidden="true"
      >
        JS
      </span>
    )
  }

  if (base.endsWith('.css') || base.endsWith('.scss') || base.endsWith('.sass')) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-[3px] bg-purple-500/20 font-mono text-[9.5px] font-extrabold leading-none text-purple-400"
        style={{ width: size + 1, height: size + 1 }}
        aria-hidden="true"
      >
        #
      </span>
    )
  }

  if (base.endsWith('.html') || base.endsWith('.htm')) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-[3px] bg-orange-500/20 font-mono text-[8px] font-extrabold leading-none text-orange-400"
        style={{ width: size + 1, height: size + 1 }}
        aria-hidden="true"
      >
        {'<>'}
      </span>
    )
  }

  if (base.endsWith('.json') || base.endsWith('.jsonc') || base === '.prettierrc') {
    return <FileJson size={size} className="shrink-0 text-amber-400" />
  }

  if (base.endsWith('.svg') || base.endsWith('.png') || base.endsWith('.jpg') || base.endsWith('.jpeg') || base.endsWith('.webp')) {
    return <ImageIcon size={size} className="shrink-0 text-emerald-400" />
  }

  if (base.endsWith('.md') || base.endsWith('.mdx')) {
    return <FileText size={size} className="shrink-0 text-sky-300" />
  }

  if (base.endsWith('.yml') || base.endsWith('.yaml') || base === 'dockerfile' || base.endsWith('.sh')) {
    return <Terminal size={size} className="shrink-0 text-teal-400" />
  }

  if (base.startsWith('.') || base.includes('config') || base.endsWith('.iml')) {
    return <Settings2 size={size} className="shrink-0 text-zinc-400" />
  }

  if (base.endsWith('.xml')) {
    return <Braces size={size} className="shrink-0 text-rose-400" />
  }

  return <FileCode2 size={size} className="shrink-0 text-zinc-400" />
}
