import type { ReactNode } from 'react'
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { seoConfig, seoHead } from '@/lib/monstarx/seo'
import { getPublicEnv } from '@/lib/config'
import { Analytics } from '@/components/Analytics'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  loader: async () => {
    const env = await getPublicEnv()
    return { analyticsId: env.PUBLIC_GA_MEASUREMENT_ID ?? '' }
  },
  // Titles, descriptions, social cards and structured data for every page come from the SEO/GEO tab
  // (src/seo.config.ts). A page that wants its own title sets head() in its own route file.
  head: (ctx) => {
    const seo = seoHead(ctx)
    return { ...seo, links: [...seo.links, { rel: 'stylesheet', href: appCss }, { rel: 'preconnect', href: 'https://fonts.googleapis.com' }, { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' }, { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Mukta+Malar:wght@400;500;600&family=Noto+Serif+Tamil:wght@400&display=swap' }, { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }] }
  },
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={seoConfig.locale || 'en'}>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-cream text-deep antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const { analyticsId } = Route.useLoaderData()
  return <><Analytics measurementId={analyticsId}/><Outlet /></>
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-maroon">The page you are looking for does not exist.</p>
      </div>
    </main>
  )
}
