import Link from 'next/link'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="container page">
      <h1>Page not found</h1>
      <p className="lead">This page does not exist, or the project is no longer public.</p>
      <Link href="/projects" className="button primary">
        Browse projects
      </Link>
    </div>
  )
}
