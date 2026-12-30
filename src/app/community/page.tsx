import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Navbar } from '../../components/Navbar'
import { ProjectCard } from '../../components/ProjectCard'
import { useApp } from '../../context/AppContext'
import { ROUTES } from '../routes'
import type { ProjectCategory } from '../../types'
import { SearchIcon } from '../../components/Icons'
import { cn } from '../../lib/utils'

const CATEGORIES: ProjectCategory[] = [
  'All',
  'SaaS',
  'Dashboards',
  'Productivity',
  'E-commerce',
  'Portfolios',
]

export const CommunityPage: React.FC = () => {
  const navigate = useNavigate()
  const { templates, remixTemplate } = useApp()
  const [category, setCategory] = useState<ProjectCategory>('All')
  const [search, setSearch] = useState('')

  const filtered = useMemo(
    () =>
      templates.filter((t) => {
        const okCat = category === 'All' || t.category === category
        const q = search.trim().toLowerCase()
        const okQ =
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.author.toLowerCase().includes(q)
        return okCat && okQ
      }),
    [templates, category, search]
  )

  return (
    <div className="home-shell">
      <Navbar />
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-6 py-10">
        <div className="section-header">
          <div>
            <h1 className="section-title text-[28px]">Community Showcase</h1>
            <p className="section-subtitle">
              Inspect live interactive apps built by the community and remix them into your workspace.
            </p>
          </div>
          <div className="search-box">
            <SearchIcon size={13} />
            <input
              placeholder="Search templates…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="category-tabs mb-7">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              className={cn('category-tab', category === cat && 'active')}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {filtered.map((tpl) => (
            <ProjectCard
              key={tpl.id}
              project={tpl}
              isTemplate
              onRemix={(p) => {
                const copy = remixTemplate(p)
                navigate(ROUTES.TEMPLATE_PREVIEW(copy.id))
              }}
            />
          ))}
        </div>
      </main>
    </div>
  )
}
