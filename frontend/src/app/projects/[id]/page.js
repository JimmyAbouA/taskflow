import Link from 'next/link'
import { notFound } from 'next/navigation'
import Pill from '@/components/Pill'
import Progress from '@/components/Progress'
import { getProject } from '@/lib/api'
import { TASK_COLUMNS, formatDate } from '@/lib/format'
import styles from './project.module.css'

export async function generateMetadata({ params }) {
  const { id } = await params
  const project = await getProject(id)
  if (!project) notFound()

  return {
    title: project.name,
    description: project.description
      ? project.description.slice(0, 160)
      : `Tasks and progress for ${project.name}.`,
  }
}

export default async function ProjectPage({ params }) {
  const { id } = await params
  const project = await getProject(id)
  if (!project) notFound()

  return (
    <div className="container page">
      <Link href="/projects" className={styles.back}>
        ← All projects
      </Link>

      <div className={styles.head}>
        <h1>{project.name}</h1>
        <Pill value={project.status} />
      </div>
      {project.description ? <p className={`lead ${styles.description}`}>{project.description}</p> : null}

      <div className={styles.summary}>
        <Progress tasks={project.tasks} />
        <p>Created {formatDate(project.createdAt)}</p>
      </div>

      <div className={styles.board}>
        {TASK_COLUMNS.map(({ status, label }) => {
          const tasks = project.tasks.filter((task) => task.status === status)
          return (
            <section key={status} className={styles.column} aria-labelledby={`column-${status}`}>
              <h2 id={`column-${status}`}>
                {label} <span>({tasks.length})</span>
              </h2>
              {tasks.length ? (
                <ul>
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <h3>{task.title}</h3>
                      {task.description ? <p>{task.description}</p> : null}
                      <div className={styles.meta}>
                        <Pill value={task.priority} suffix=" priority" />
                        {task.dueDate ? <span>Due {formatDate(task.dueDate)}</span> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.none}>No tasks here</p>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
