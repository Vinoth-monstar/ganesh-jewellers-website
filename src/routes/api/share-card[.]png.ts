import { createFileRoute } from '@tanstack/react-router'
import { absoluteUrl, seoConfig } from '@/lib/monstarx/seo'

// Keep old shared links working. Binary images are skipped by MonstarX GitHub
// sync, so the owner setting points to a verified, versioned public image URL.
export const Route = createFileRoute('/api/share-card.png')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const image = seoConfig.image
        // A legacy owner setting can point to this route; avoid redirect loops.
        const target = image && !new URL(image, request.url).pathname.endsWith('/api/share-card.png')
          ? absoluteUrl(image)
          : 'https://raw.githubusercontent.com/Vinoth-monstar/ganesh-jewellers-website/b01e62597b2e5820f0c2fe31a0926eded8deef56/public/images/ganesh-jewellers-og-1200x630.png'
        return Response.redirect(new URL(target, request.url), 302)
      },
    },
  },
})
