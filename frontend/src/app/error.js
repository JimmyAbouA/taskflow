'use client'

export default function ErrorPage() {
  return (
    <div className="container page" role="alert">
      <h1>We could not load this page</h1>
      <p className="lead">The TaskFlow server is not answering right now. Please try again in a moment.</p>
      <button type="button" className="button primary" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  )
}
