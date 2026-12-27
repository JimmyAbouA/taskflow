import Link from 'next/link'
import Pill from './Pill'
import Progress from './Progress'
import styles from './ProjectCard.module.css'

const PREVIEW_COUNT = 3

export default function ProjectCard({ project }) {
  const preview = project.tasks.slice(0, PREVIEW_COUNT)
  const remaining = project.tasks.length - preview.length

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <h3>
          <Link href={`/projects/${project.id}`} className={styles.link}>
            {project.name}
          </Link>
        </h3>
        <Pill value={project.status} />
      </div>

      {project.description ? <p className={styles.description}>{project.description}</p> : null}

      {preview.length ? (
        <ul className={styles.tasks}>
          {preview.map((task) => (
            <li key={task.id}>
              <span className={styles.title}>{task.title}</span>
              <Pill value={task.status} />
            </li>
          ))}
        </ul>
      ) : null}
      {remaining > 0 ? <p className={styles.more}>+ {remaining} more</p> : null}

      <div className={styles.foot}>
        <Progress tasks={project.tasks} />
      </div>
    </article>
  )
}
