import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Project } from '../types'
import { ROUTES } from '../app/routes'
import { compileProjectToHtml } from '../utils/previewCompiler'
import { EyeIcon, RemixIcon, TrashIcon } from './Icons'
import { Button } from './ui/button'

interface ProjectCardProps {
  project: Project
  isTemplate?: boolean
  onRemix?: (project: Project) => void
  onDelete?: (id: string) => void
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isTemplate = false,
  onRemix,
  onDelete,
}) => {
  const navigate = useNavigate()
  const targetUrl = isTemplate
    ? ROUTES.TEMPLATE_PREVIEW(project.id)
    : ROUTES.PROJECT_DETAIL(project.id)

  const srcDoc = useMemo(
    () => compileProjectToHtml(project.files, { enableRuntimeBridge: false }),
    [project.files]
  )

  return (
    <article className="project-card">
      <div
        className="project-thumb"
        onClick={() => navigate(targetUrl)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && navigate(targetUrl)}
      >
        <iframe
          className="thumb-iframe"
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          title={`${project.name} preview`}
          loading="lazy"
          tabIndex={-1}
        />
        <span className="thumb-category-pill">{project.category}</span>
        <div className="thumb-overlay">
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              navigate(targetUrl)
            }}
          >
            <EyeIcon size={13} /> {isTemplate ? 'Preview' : 'Open'}
          </Button>
          {isTemplate && onRemix ? (
            <Button
              variant="primary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onRemix(project)
              }}
            >
              <RemixIcon size={13} /> Remix
            </Button>
          ) : onDelete ? (
            <Button
              variant="danger"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(project.id)
              }}
            >
              <TrashIcon size={13} /> Delete
            </Button>
          ) : null}
        </div>
      </div>

      <div className="project-meta">
        <div className="project-meta-left">
          <span className="project-author-avatar" style={{ background: project.gradient }}>
            {project.authorInitials}
          </span>
          <div className="project-title-wrap">
            <div className="project-name">{project.name}</div>
            <div className="project-sub">
              {isTemplate
                ? `by ${project.author}`
                : `Updated ${new Date(project.updatedAt).toLocaleDateString()}`}
            </div>
          </div>
        </div>
        {isTemplate ? (
          <span className="project-stats" title="Remixes">
            <RemixIcon size={12} /> {project.remixes.toLocaleString()}
          </span>
        ) : (
          <span className="project-stats">{project.visibility}</span>
        )}
      </div>
    </article>
  )
}
