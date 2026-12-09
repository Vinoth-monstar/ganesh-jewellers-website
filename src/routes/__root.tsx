import type { ReactNode } from 'react'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { seoConfig, seoHead } from '@/lib/monstarx/seo'
import { getPublicEnv } from '@/lib/config'
import { shop } from '@/content/site'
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
    const scripts = seo.scripts.map((script) => {
      const entity = JSON.parse(script.children) as Record<string, unknown>
      if (entity['@type'] !== 'JewelryStore') return script
      return {
        ...script,
        children: JSON.stringify({
          ...entity,
          telephone: [shop.phone, shop.secondaryPhone],
          email: shop.email,
          openingHours: 'Tu-Su 10:30-21:00',
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: [
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
                'Sunday',
              ],
              opens: '10:30',
              closes: '21:00',
            },
          ],
          contactPoint: [shop.phone, shop.secondaryPhone].map((telephone) => ({
            '@type': 'ContactPoint',
            telephone,
            email: shop.email,
            contactType: 'customer service',
          })),
        }),
      }
    })
    return {
      ...seo,
      scripts,
      links: [
        ...seo.links,
        { rel: 'stylesheet', href: appCss },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,600;1,8..60,600&family=Mukta:wght@400;600&family=Mukta+Malar:wght@400;600&family=Noto+Serif+Tamil:wght@600&display=swap',
        },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '512x512', href: '/favicon-512.png' },
      ],
    }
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
  return (
    <>
      <Analytics measurementId={analyticsId} />
      <Outlet />
    </>
  )
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-maroon">
          The page you are looking for does not exist.
        </p>
      </div>
    </main>
  )
}
