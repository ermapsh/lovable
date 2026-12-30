import React from 'react'
export {
  ArrowUp as ArrowUpIcon,
  Plus as PlusIcon,
  Paperclip as PaperclipIcon,
  Globe as GlobeIcon,
  Lock as LockIcon,
  Sparkles as SparklesIcon,
  Eye as EyeIcon,
  Code2 as CodeIcon,
  Columns2 as ColumnsIcon,
  Monitor as MonitorIcon,
  Tablet as TabletIcon,
  Smartphone as SmartphoneIcon,
  RefreshCw as RefreshIcon,
  ExternalLink as ExternalLinkIcon,
  ChevronDown as ChevronDownIcon,
  ChevronRight as ChevronRightIcon,
  History as HistoryIcon,
  Terminal as TerminalIcon,
  MousePointerClick as MousePointerIcon,
  FileCode2 as FileIcon,
  Copy as CopyIcon,
  Check as CheckIcon,
  X as XIcon,
  Trash2 as TrashIcon,
  Download as DownloadIcon,
  Database as DatabaseIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  GitFork as RemixIcon,
  Rocket as RocketIcon,
  Undo2 as UndoIcon,
  Zap as ZapIcon,
  Layers as LayersIcon,
  FolderKanban as ProjectsIcon,
  Compass as CompassIcon,
  LogOut as LogOutIcon,
  User as UserIcon,
  KeyRound as KeyIcon,
} from 'lucide-react'

/** Brand mark — custom multi-stop glossy gradient heart */
export const LovableHeart: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="lovable-heart-grad" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4B8BFF" />
        <stop offset="32%" stopColor="#8B5CF6" />
        <stop offset="65%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#FF6B35" />
      </linearGradient>
      <radialGradient id="lovable-heart-glow" cx="28%" cy="22%" r="60%">
        <stop offset="0%" stopColor="#BFDBFE" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#BFDBFE" stopOpacity="0" />
      </radialGradient>
    </defs>
    <path
      d="M16 28.5C15.4 28.5 14.8 28.3 14.3 27.9C7.8 22.8 3 18.2 3 11.7C3 7.2 6.5 3.8 10.9 3.8C13.2 3.8 15 4.8 16 6.4C17 4.8 18.8 3.8 21.1 3.8C25.5 3.8 29 7.2 29 11.7C29 18.2 24.2 22.8 17.7 27.9C17.2 28.3 16.6 28.5 16 28.5Z"
      fill="url(#lovable-heart-grad)"
    />
    <path
      d="M16 28.5C15.4 28.5 14.8 28.3 14.3 27.9C7.8 22.8 3 18.2 3 11.7C3 7.2 6.5 3.8 10.9 3.8C13.2 3.8 15 4.8 16 6.4C17 4.8 18.8 3.8 21.1 3.8C25.5 3.8 29 7.2 29 11.7C29 18.2 24.2 22.8 17.7 27.9C17.2 28.3 16.6 28.5 16 28.5Z"
      fill="url(#lovable-heart-glow)"
    />
  </svg>
)

/** GitHub brand icon (removed from lucide-react v1) */
export const GitHubIcon: React.FC<{ size?: number; className?: string }> = ({ size = 15, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
)
