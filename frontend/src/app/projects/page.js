import Link from 'next/link'
import ProjectCard from '@/components/ProjectCard'
import { getProjects } from '@/lib/api'
import { PROJECT_STATUSES, labelOf } from '@/lib/format'
import styles from './projects.module.css'

export const metadata = {
  title: 'Projects',
  description: 'Browse public TaskFlow projects and see how their tasks are progressing.',
}

function hrefFor({ status, page }) {
  const query = new URLSearchParams()
  if (status) query.set('status', status)
  if (page > 1) query.set('page', String(page))
  const suffix = query.toString()
  return suffix ? `/projects?${suffix}` : '/projects'
}

export default async function ProjectsPage({ searchParams }) {
  const params = await searchParams
  const status = PROJECT_STATUSES.includes(params.status) ? params.status : ''
  const requestedPage = Number(params.page)
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  const { projects, meta } = await getProjects({ page, status })

  return (
    <div className="container page">
      <h1>Projects</h1>
      <p className="lead">Public projects and the tasks inside them. Open one to see every task.</p>

      <nav className={styles.filters} aria-label="Filter by status">
        {['', ...PROJECT_STATUSES].map((value) => (
          <Link
            key={value || 'all'}
            href={hrefFor({ status: value, page: 1 })}
            aria-current={value === status ? 'true' : undefined}
          >
            {value ? labelOf(value) : 'All'}
          </Link>
        ))}
      </nav>

      <h2 className="visually-hidden">Results</h2>
      {projects.length ? (
        <div className="grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <p className="empty">
          {status || page > 1 ? 'No projects match this view.' : 'No public projects yet.'}
        </p>
      )}

      {meta.totalPages > 1 ? (
        <nav className={styles.pages} aria-label="Pages">
          {page > 1 ? (
            <Link className="button" href={hrefFor({ status, page: Math.min(page - 1, meta.totalPages) })}>
              Previous
            </Link>
          ) : null}
          <span>
            Page {page} of {meta.totalPages}
          </span>
          {page < meta.totalPages ? (
            <Link className="button" href={hrefFor({ status, page: page + 1 })}>
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  )
}
