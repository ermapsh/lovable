export type SyntaxLang = 'ts' | 'js' | 'css' | 'html' | 'json' | 'md' | 'yaml' | 'sh' | 'text'

export function getLanguageMeta(filePath: string | null | undefined): { id: SyntaxLang; label: string } {
  if (!filePath) return { id: 'text', label: 'Plain Text' }
  const lower = filePath.toLowerCase()
  const base = lower.split('/').pop() || lower

  if (base.endsWith('.tsx')) return { id: 'ts', label: 'TypeScript JSX' }
  if (base.endsWith('.ts') || base.endsWith('.mts') || base.endsWith('.cts')) return { id: 'ts', label: 'TypeScript' }
  if (base.endsWith('.jsx')) return { id: 'js', label: 'JavaScript JSX' }
  if (base.endsWith('.js') || base.endsWith('.mjs') || base.endsWith('.cjs')) return { id: 'js', label: 'JavaScript' }
  if (base.endsWith('.css')) return { id: 'css', label: 'CSS' }
  if (base.endsWith('.scss') || base.endsWith('.sass')) return { id: 'css', label: 'SCSS' }
  if (base.endsWith('.html') || base.endsWith('.htm')) return { id: 'html', label: 'HTML' }
  if (base.endsWith('.svg') || base.endsWith('.xml') || base.endsWith('.iml')) return { id: 'html', label: 'XML / SVG' }
  if (base.endsWith('.json') || base.endsWith('.jsonc') || base === '.prettierrc') return { id: 'json', label: 'JSON' }
  if (base.endsWith('.md') || base.endsWith('.mdx')) return { id: 'md', label: 'Markdown' }
  if (base.endsWith('.yml') || base.endsWith('.yaml') || base.startsWith('.env')) return { id: 'yaml', label: 'YAML / Config' }
  if (base.endsWith('.sh') || base.endsWith('.bash') || base.endsWith('.zsh')) return { id: 'sh', label: 'Shell' }
  if (base === 'dockerfile') return { id: 'sh', label: 'Dockerfile' }
  return { id: 'text', label: 'Plain Text' }
}

export function formatBytes(text: string): string {
  const bytes = new Blob([text]).size
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}
