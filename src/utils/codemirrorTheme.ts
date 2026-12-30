import type { Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { javascript } from '@codemirror/lang-javascript'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { json } from '@codemirror/lang-json'
import { markdown } from '@codemirror/lang-markdown'
import { indentationMarkers } from '@replit/codemirror-indentation-markers'

export function getLanguageExtension(filePath: string): Extension {
  const lower = filePath.toLowerCase()
  const base = lower.split('/').pop() || lower

  if (base.endsWith('.tsx')) return javascript({ jsx: true, typescript: true })
  if (base.endsWith('.ts') || base.endsWith('.mts') || base.endsWith('.cts')) {
    return javascript({ typescript: true })
  }
  if (base.endsWith('.jsx')) return javascript({ jsx: true })
  if (base.endsWith('.js') || base.endsWith('.mjs') || base.endsWith('.cjs')) return javascript()
  if (base.endsWith('.css') || base.endsWith('.scss') || base.endsWith('.sass')) return css()
  if (base.endsWith('.html') || base.endsWith('.htm') || base.endsWith('.svg') || base.endsWith('.xml')) {
    return html()
  }
  if (base.endsWith('.json') || base.endsWith('.jsonc') || base === '.prettierrc') return json()
  if (base.endsWith('.md') || base.endsWith('.mdx')) return markdown()
  return []
}

const darkEditorTheme = EditorView.theme(
  {
    '&': {
      color: '#e2dfd5',
      backgroundColor: '#1e1e1d',
      height: '100%',
      fontSize: '12.5px',
    },
    '.cm-scroller': {
      fontFamily: "var(--font-mono)",
      lineHeight: '1.65',
      overflow: 'auto',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: '#d9b55c',
    },
    '.cm-line': {
      padding: '0 16px',
    },
    '.cm-gutters': {
      backgroundColor: '#1e1e1d',
      color: '#636058',
      borderRight: '1px solid rgba(255, 255, 255, 0.07)',
      minWidth: '50px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 10px 0 8px',
      minWidth: '34px',
    },
    '.cm-foldGutter .cm-gutterElement': {
      padding: '0 4px 0 2px',
      color: '#6e6b62',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
      color: '#e8e5d8',
      fontWeight: '500',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(217, 181, 92, 0.24) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      backgroundColor: 'rgba(217, 181, 92, 0.28) !important',
    },
    '&.cm-focused .cm-matchingBracket': {
      backgroundColor: 'rgba(120, 194, 185, 0.2)',
      outline: '1px solid rgba(120, 194, 185, 0.45)',
      borderRadius: '2px',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#d9b55c',
      borderLeftWidth: '1.5px',
    },
  },
  { dark: true }
)

const lightEditorTheme = EditorView.theme(
  {
    '&': {
      color: '#2c2a26',
      backgroundColor: '#faf9f6',
      height: '100%',
      fontSize: '12.5px',
    },
    '.cm-scroller': {
      fontFamily: "var(--font-mono)",
      lineHeight: '1.65',
      overflow: 'auto',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: '#b55a3e',
    },
    '.cm-line': {
      padding: '0 16px',
    },
    '.cm-gutters': {
      backgroundColor: '#faf9f6',
      color: '#9e998e',
      borderRight: '1px solid rgba(28, 28, 28, 0.09)',
      minWidth: '50px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 10px 0 8px',
      minWidth: '34px',
    },
    '.cm-foldGutter .cm-gutterElement': {
      padding: '0 4px 0 2px',
      color: '#9e998e',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(28, 28, 28, 0.04)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(28, 28, 28, 0.04)',
      color: '#1c1b18',
      fontWeight: '500',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(181, 90, 62, 0.16) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      backgroundColor: 'rgba(181, 90, 62, 0.22) !important',
    },
    '&.cm-focused .cm-matchingBracket': {
      backgroundColor: 'rgba(44, 122, 123, 0.14)',
      outline: '1px solid rgba(44, 122, 123, 0.4)',
      borderRadius: '2px',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#b55a3e',
      borderLeftWidth: '1.5px',
    },
  },
  { dark: false }
)

// Warm charcoal Antigravity syntax highlighting (matches user's IDE screenshot)
const darkHighlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword], color: '#e07a7b' },
  { tag: [t.modifier, t.self, t.atom], color: '#e07a7b' },
  { tag: [t.operator, t.punctuation, t.separator, t.bracket], color: '#a6a194' },
  { tag: [t.typeName, t.className, t.namespace, t.changed, t.annotation], color: '#d9b55c' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: '#78c2b9' },
  { tag: [t.tagName], color: '#78c2b9' },
  { tag: [t.attributeName], color: '#e0a46b' },
  { tag: [t.propertyName], color: '#d8d5c9' },
  { tag: [t.variableName, t.labelName], color: '#e2dfd5' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: '#99b86c' },
  { tag: [t.number, t.integer, t.float, t.bool, t.null, t.unit], color: '#b39ae0' },
  { tag: [t.regexp, t.escape], color: '#e0a46b' },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: '#6e6b62', fontStyle: 'italic' },
  { tag: [t.heading], color: '#d9b55c', fontWeight: '700' },
  { tag: [t.link, t.url], color: '#78c2b9', textDecoration: 'underline' },
  { tag: [t.invalid], color: '#f87171' },
])

const lightHighlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword], color: '#b5454a' },
  { tag: [t.modifier, t.self, t.atom], color: '#b5454a' },
  { tag: [t.operator, t.punctuation, t.separator, t.bracket], color: '#6e6a60' },
  { tag: [t.typeName, t.className, t.namespace, t.changed, t.annotation], color: '#9a6e17' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: '#2c7a7b' },
  { tag: [t.tagName], color: '#2c7a7b' },
  { tag: [t.attributeName], color: '#a95d1e' },
  { tag: [t.propertyName], color: '#2d5e8c' },
  { tag: [t.variableName, t.labelName], color: '#2c2a26' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: '#537a2d' },
  { tag: [t.number, t.integer, t.float, t.bool, t.null, t.unit], color: '#7a52a8' },
  { tag: [t.regexp, t.escape], color: '#a95d1e' },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: '#8b8579', fontStyle: 'italic' },
  { tag: [t.heading], color: '#9a6e17', fontWeight: '700' },
  { tag: [t.link, t.url], color: '#2c7a7b', textDecoration: 'underline' },
  { tag: [t.invalid], color: '#dc2626' },
])

export function getAntigravityThemeExtensions(isDark: boolean): Extension[] {
  return [
    isDark ? darkEditorTheme : lightEditorTheme,
    syntaxHighlighting(isDark ? darkHighlightStyle : lightHighlightStyle),
    indentationMarkers({
      highlightActiveBlock: true,
      hideFirstIndent: true,
      markerType: 'codeOnly',
      thickness: 1,
      colors: isDark
        ? {
            light: 'rgba(255,255,255,0.1)',
            dark: 'rgba(255,255,255,0.1)',
            activeLight: 'rgba(217,181,92,0.38)',
            activeDark: 'rgba(217,181,92,0.38)',
          }
        : {
            light: 'rgba(28,28,28,0.1)',
            dark: 'rgba(28,28,28,0.1)',
            activeLight: 'rgba(181,90,62,0.4)',
            activeDark: 'rgba(181,90,62,0.4)',
          },
    }),
  ]
}
