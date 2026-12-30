import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import type { Project } from '../types'
import { compileProjectToHtml, downloadTextFile } from '../utils/previewCompiler'
import { API_BASE_URL } from '../lib/api'
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GitHubIcon,
  GlobeIcon,
  KeyIcon,
  RocketIcon,
} from './Icons'
import { Button } from './ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'

/* -------------------- Global Auth Modal (Demo UI) -------------------- */
export const AuthModal: React.FC = () => {
  const { authOpen, setAuthOpen, settings, updateSettings, showToast } = useApp()
  const [name, setName] = useState(settings.displayName || 'Alex Rivera')
  const [email, setEmail] = useState('alex@example.com')

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings({ signedIn: true, displayName: name.trim() || 'Builder' })
    setAuthOpen(false)
    showToast(`Signed in as ${name.trim() || 'Builder'} (local demo)`)
  }

  return (
    <Dialog open={authOpen} onOpenChange={setAuthOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Welcome to Lovable</DialogTitle>
          <DialogDescription>
            Local demo session — your projects are saved in your browser via <code>localStorage</code>.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSignIn}>
          <DialogBody>
            <div className="field">
              <label htmlFor="auth-name">Display name</label>
              <input
                id="auth-name"
                className="field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAuthOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Continue to Workspace
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------- Global Settings / AI Provider Modal -------------------- */
export const SettingsModal: React.FC = () => {
  const { settingsOpen, setSettingsOpen, settings, updateSettings, showToast } = useApp()
  const [provider, setProvider] = useState(settings.apiProvider)
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [model, setModel] = useState(settings.model)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings({ apiProvider: provider, apiKey: apiKey.trim(), model: model.trim() || 'gpt-4o-mini' })
    setSettingsOpen(false)
    showToast('Workspace settings saved')
  }

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Provider &amp; Settings</DialogTitle>
          <DialogDescription>
            Runs the built-in client-side builder engine by default. Connect a provider when you want live backend LLM generation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave}>
          <DialogBody>
            <div className="field">
              <label>Connected API Gateway</label>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-[12px] text-[var(--ink-85)]">
                {API_BASE_URL}
              </div>
              <p className="field-hint">
                Configured via <code>VITE_API_URL</code> (defaults to <code>http://localhost:8080</code> in dev).
              </p>
            </div>
            <div className="field">
              <label htmlFor="ai-provider">Generation Engine</label>
              <select
                id="ai-provider"
                className="field-select"
                value={provider}
                onChange={(e) => setProvider(e.target.value as typeof provider)}
              >
                <option value="builtin">Built-in Instant Builder (Offline / Free)</option>
                <option value="openai">OpenAI (Custom key)</option>
                <option value="anthropic">Anthropic Claude (Custom key)</option>
                <option value="gemini">Google Gemini (Custom key)</option>
              </select>
            </div>
            {provider !== 'builtin' && (
              <>
                <div className="field">
                  <label htmlFor="ai-key" className="flex items-center gap-1.5">
                    <KeyIcon size={13} /> API Key (stored locally in browser)
                  </label>
                  <input
                    id="ai-key"
                    type="password"
                    className="field-input"
                    placeholder="sk-..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ai-model">Model name</label>
                  <input
                    id="ai-model"
                    className="field-input"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  />
                </div>
                <p className="field-hint">
                  Tip: Direct browser calls require CORS support or a small backend proxy when deploying to production.
                </p>
              </>
            )}
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSettingsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save settings
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------- Publish Modal -------------------- */
export const PublishModal: React.FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project
  onPublished: (url: string) => void
}> = ({ open, onOpenChange, project, onPublished }) => {
  const { showToast } = useApp()
  const [publishing, setPublishing] = useState(false)
  const [copied, setCopied] = useState(false)

  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-app'
  const url = project.publishedUrl || `https://${slug}.lovable.app`

  const handlePublish = () => {
    setPublishing(true)
    window.setTimeout(() => {
      setPublishing(false)
      onPublished(url)
      showToast('Simulated preview deployment ready!')
    }, 900)
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(url)
    setCopied(true)
    showToast('Copied preview URL')
    window.setTimeout(() => setCopied(false), 1600)
  }

  const handleDownload = () => {
    const bundle = compileProjectToHtml(project.files, { forExport: true })
    downloadTextFile(`${slug}.html`, bundle, 'text/html;charset=utf-8')
    showToast(`Downloaded ${slug}.html`)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RocketIcon size={17} /> Publish &amp; Share
          </DialogTitle>
          <DialogDescription>
            Preview deployments are simulated in this frontend clone. Download the HTML bundle to host anywhere immediately.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="field">
            <label>Preview URL</label>
            <div className="publish-url-box">
              <GlobeIcon size={14} className="text-[#16a34a] shrink-0" />
              <span>{url}</span>
              <Button variant="icon" onClick={handleCopy} aria-label="Copy URL">
                {copied ? <CheckIcon size={14} className="text-[#16a34a]" /> : <CopyIcon size={14} />}
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 text-[12.5px] text-[var(--ink-70)] flex items-start gap-2.5">
            <ExternalLinkIcon size={15} className="shrink-0 mt-0.5 text-[#4f46e5]" />
            <div>
              <strong className="text-[var(--ink)]">Export standalone build</strong>
              <p className="mt-0.5">
                Includes all <code>index.html</code>, <code>styles.css</code>, and <code>app.js</code> files compiled into a single ready-to-deploy HTML file.
              </p>
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={handleDownload}>
            <DownloadIcon size={14} /> Download HTML
          </Button>
          <Button variant="publish" onClick={handlePublish} disabled={publishing}>
            <RocketIcon size={14} />
            {publishing ? 'Deploying…' : project.publishedUrl ? 'Update deployment' : 'Publish app'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------- GitHub / Export Modal -------------------- */
export const ExportModal: React.FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project
}> = ({ open, onOpenChange, project }) => {
  const { showToast } = useApp()
  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lovable-app'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitHubIcon size={17} /> Export &amp; GitHub Sync
          </DialogTitle>
          <DialogDescription>
            Export your virtual project files directly. Connect a backend OAuth app to enable live GitHub repository pushes.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              className="justify-start h-11"
              onClick={() => {
                const html = compileProjectToHtml(project.files, { forExport: true })
                downloadTextFile(`${slug}.html`, html, 'text/html;charset=utf-8')
                showToast(`Exported ${slug}.html`)
              }}
            >
              <DownloadIcon size={15} />
              <span>Download single-file HTML bundle</span>
            </Button>
            <Button
              variant="secondary"
              className="justify-start h-11"
              onClick={() => {
                downloadTextFile(`${slug}-project.json`, JSON.stringify(project, null, 2), 'application/json')
                showToast(`Exported ${slug}-project.json`)
              }}
            >
              <DownloadIcon size={15} />
              <span>Export project JSON (files + chat history)</span>
            </Button>
          </div>
          <p className="field-hint">
            Includes {project.files.length} source file(s): {project.files.map((f) => f.path).join(', ')}.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="primary" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
