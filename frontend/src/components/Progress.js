import { progressOf } from '@/lib/format'
import styles from './Progress.module.css'

export default function Progress({ tasks }) {
  const { done, total, percent } = progressOf(tasks)

  if (total === 0) return <p className={styles.text}>No tasks yet</p>

  return (
    <div>
      <p className={styles.text}>
        {done} of {total} {total === 1 ? 'task' : 'tasks'} done
      </p>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.bar} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
