import Link from 'next/link'
import { connection } from 'next/server'
import ProjectCard from '@/components/ProjectCard'
import { getProjects } from '@/lib/api'
import styles from './page.module.css'

const features = [
  {
    title: 'Organised projects',
    text: 'Every project has a clear status, a description and its own list of tasks.',
  },
  {
    title: 'Tasks that move',
    text: 'Follow each task from to do, to in progress, to done, with priorities and due dates.',
  },
  {
    title: 'You choose what is public',
    text: 'Projects stay private until their owner decides to share them here.',
  },
]

export default async function HomePage() {
  await connection()

  // The landing page should still open if the API is down, so a failure here
  // only hides the latest projects.
  let latest = []
  try {
    latest = (await getProjects({ limit: 3 })).projects
  } catch (err) {
    console.error('Could not load the latest projects:', err.message)
  }

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <h1>See every project move from plan to done</h1>
          <p>
            TaskFlow keeps projects and their tasks in one place, so everyone knows what is planned,
            what is in progress and what is finished.
          </p>
          <Link href="/projects" className="button primary">
            Browse projects
          </Link>
        </div>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="features">
        <h2 id="features">What TaskFlow does</h2>
        <div className="grid">
          {features.map((feature) => (
            <div key={feature.title} className={styles.feature}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {latest.length ? (
        <section className={`container ${styles.section}`} aria-labelledby="latest">
          <div className={styles.sectionHead}>
            <h2 id="latest">Latest projects</h2>
            <Link href="/projects">View all projects</Link>
          </div>
          <div className="grid">
            {latest.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
