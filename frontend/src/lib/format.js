export const PROJECT_STATUSES = ['active', 'on-hold', 'completed', 'archived']

export const TASK_COLUMNS = [
  { status: 'todo', label: 'To do' },
  { status: 'in-progress', label: 'In progress' },
  { status: 'done', label: 'Done' },
]

const LABELS = {
  active: 'Active',
  'on-hold': 'On hold',
  completed: 'Completed',
  archived: 'Archived',
  todo: 'To do',
  'in-progress': 'In progress',
  done: 'Done',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function labelOf(value) {
  return LABELS[value] || value
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
}

export function progressOf(tasks) {
  const done = tasks.filter((task) => task.status === 'done').length
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0
  return { done, total: tasks.length, percent }
}
