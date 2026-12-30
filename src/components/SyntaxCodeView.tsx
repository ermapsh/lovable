import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Compartment, EditorState } from '@codemirror/state'
import {
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  lineNumbers,
} from '@codemirror/view'
import { bracketMatching, foldGutter, indentOnInput, indentUnit } from '@codemirror/language'
import { Check, ChevronRight, Copy, Download, WrapText } from 'lucide-react'
import { formatBytes, getLanguageMeta } from '../utils/syntaxHighlight'
import { getAntigravityThemeExtensions, getLanguageExtension } from '../utils/codemirrorTheme'
import { FileTypeIcon } from './FileTypeIcon'
import { cn } from '../lib/utils'

interface SyntaxCodeViewProps {
  path: string
  code: string
  readOnly?: boolean
  onChange?: (next: string) => void
  onDownload?: () => void
  className?: string
}

export const SyntaxCodeView: React.FC<SyntaxCodeViewProps> = ({
  path,
  code,
  readOnly = false,
  onChange,
  onDownload,
  className,
}) => {
  const [wrap, setWrap] = useState(false)
  const [copied, setCopied] = useState(false)
  const [cursorInfo, setCursorInfo] = useState<{ line: number; col: number }>({ line: 1, col: 1 })
  const [isDark, setIsDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  )

  const hostRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const codeRef = useRef(code)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    codeRef.current = code
  }, [code])

  const langCompartment = useMemo(() => new Compartment(), [])
  const themeCompartment = useMemo(() => new Compartment(), [])
  const wrapCompartment = useMemo(() => new Compartment(), [])
  const readOnlyCompartment = useMemo(() => new Compartment(), [])

  const langMeta = useMemo(() => getLanguageMeta(path), [path])
  const pathSegments = useMemo(() => path.split('/').filter(Boolean), [path])
  const lineCount = useMemo(() => code.split('\n').length, [code])
  const sizeLabel = useMemo(() => formatBytes(code), [code])

  // Follow system light/dark theme live
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onThemeChange = (e: MediaQueryListEvent) => setIsDark(e.matches)
    mq.addEventListener('change', onThemeChange)
    return () => mq.removeEventListener('change', onThemeChange)
  }, [])

  // Mount CodeMirror 6 instance once
  useEffect(() => {
    if (!hostRef.current) return

    const view = new EditorView({
      state: EditorState.create({
        doc: codeRef.current,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          foldGutter(),
          drawSelection(),
          dropCursor(),
          bracketMatching(),
          indentOnInput(),
          indentUnit.of('  '),
          langCompartment.of(getLanguageExtension(path)),
          themeCompartment.of(getAntigravityThemeExtensions(isDark)),
          wrapCompartment.of(wrap ? EditorView.lineWrapping : []),
          readOnlyCompartment.of([
            EditorState.readOnly.of(readOnly),
            EditorView.editable.of(!readOnly),
          ]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged && onChangeRef.current) {
              const nextDoc = update.state.doc.toString()
              if (nextDoc !== codeRef.current) {
                codeRef.current = nextDoc
                onChangeRef.current(nextDoc)
              }
            }
            if (update.selectionSet || update.docChanged) {
              const head = update.state.selection.main.head
              const line = update.state.doc.lineAt(head)
              setCursorInfo({ line: line.number, col: head - line.from + 1 })
            }
          }),
        ],
      }),
      parent: hostRef.current,
    })

    viewRef.current = view
    return () => {
      view.destroy()
      viewRef.current = null
    }
    // Reconfigure dynamically below instead of recreating view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync external document updates (file switch / streaming update)
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (code !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: code },
        selection: { anchor: 0 },
        scrollIntoView: true,
      })
    }
  }, [code, path])

  // Reconfigure language on file change
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: langCompartment.reconfigure(getLanguageExtension(path)),
    })
  }, [path, langCompartment])

  // Reconfigure theme on system light/dark change
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeCompartment.reconfigure(getAntigravityThemeExtensions(isDark)),
    })
  }, [isDark, themeCompartment])

  // Reconfigure word wrap
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: wrapCompartment.reconfigure(wrap ? EditorView.lineWrapping : []),
    })
  }, [wrap, wrapCompartment])

  // Reconfigure readOnly
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: readOnlyCompartment.reconfigure([
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
      ]),
    })
  }, [readOnly, readOnlyCompartment])

  const handleCopy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={cn('ide-view', className)}>
      {/* Breadcrumb & action bar */}
      <div className="ide-breadcrumb-bar">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
          {pathSegments.map((seg, idx) => {
            const isLast = idx === pathSegments.length - 1
            return (
              <React.Fragment key={`${seg}-${idx}`}>
                {idx > 0 && <ChevronRight size={12} className="shrink-0 text-[var(--ide-muted)]" />}
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 font-mono text-[11.5px]',
                    isLast ? 'font-medium text-[var(--ide-fg)]' : 'text-[var(--ide-muted)]'
                  )}
                >
                  {isLast && <FileTypeIcon path={path} size={13} />}
                  {seg}
                </span>
              </React.Fragment>
            )
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setWrap((w) => !w)}
            className={cn('ide-action-btn', wrap && 'active')}
            title={wrap ? 'Disable word wrap' : 'Enable word wrap'}
          >
            <WrapText size={13} />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="ide-action-btn"
            title="Copy code"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="ide-action-btn"
              title="Download file"
            >
              <Download size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Real CodeMirror 6 Surface */}
      <div ref={hostRef} className="ide-cm-host" />

      {/* Status bar */}
      <div className="ide-statusbar">
        <div className="flex items-center gap-3">
          <span>
            Ln {cursorInfo.line}, Col {cursorInfo.col}
          </span>
          <span className="hidden sm:inline">{lineCount} lines</span>
          <span className="hidden md:inline">{sizeLabel}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">CodeMirror 6</span>
          <span className="hidden sm:inline">UTF-8</span>
          <span>{wrap ? 'Wrap' : 'No Wrap'}</span>
          <span className="font-medium text-[var(--ide-accent)]">{langMeta.label}</span>
        </div>
      </div>
    </div>
  )
}
