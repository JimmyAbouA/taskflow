import { cache } from 'react'

// Only used on the server, so the browser never needs to know this address.
const API_URL = (process.env.API_URL || 'http://localhost:5000/api').replace(/\/$/, '')

async function request(path) {
  // no-store: a project that is made private disappears on the next page load.
  const res = await fetch(`${API_URL}/public${path}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  })

  // 400 means the id in the URL is malformed, which to a visitor is "not found".
  if (res.status === 404 || res.status === 400) return null
  if (!res.ok) throw new Error(`The API answered with status ${res.status}`)

  return res.json()
}

export async function getProjects({ page = 1, limit = 12, status = '' } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (status) query.set('status', status)

  const body = await request(`/projects?${query}`)
  return {
    projects: body?.data ?? [],
    meta: body?.meta ?? { page: 1, total: 0, totalPages: 0 },
  }
}

// cache() lets the page and its metadata share one request.
export const getProject = cache(async (id) => {
  const body = await request(`/projects/${encodeURIComponent(id)}`)
  return body?.data ?? null
})
