import { labelOf } from '@/lib/format'
import styles from './Pill.module.css'

const tones = {
  active: 'info',
  todo: 'info',
  medium: 'info',
  'on-hold': 'warn',
  'in-progress': 'warn',
  high: 'warn',
  completed: 'ok',
  done: 'ok',
  low: 'ok',
}

export default function Pill({ value, suffix = '' }) {
  return (
    <span className={`${styles.pill} ${styles[tones[value] || 'neutral']}`}>
      {labelOf(value)}
      {suffix}
    </span>
  )
}
