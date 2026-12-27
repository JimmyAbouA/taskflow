import Header from '@/components/Header'
import './globals.css'

// Vercel provides VERCEL_PROJECT_PRODUCTION_URL by itself, without "https://".
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteUrl =
  process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000')
const adminUrl = process.env.ADMIN_URL || 'http://localhost:5173'

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'TaskFlow | Simple project and task management',
    template: '%s | TaskFlow',
  },
  description:
    'TaskFlow keeps projects and their tasks in one place, so everyone can see what is planned, in progress and done.',
  openGraph: { siteName: 'TaskFlow', type: 'website' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header adminUrl={adminUrl} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="footer">
          <div className="container">TaskFlow, a Compu-Vision internship project</div>
        </footer>
      </body>
    </html>
  )
}
