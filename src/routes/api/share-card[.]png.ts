import { createFileRoute } from '@tanstack/react-router'

// Keep the previous public sharing URL working with the supplied logo artwork.
export const Route = createFileRoute('/api/share-card.png')({
  server: {
    handlers: {
      GET: ({ request }) =>
        Response.redirect(new URL('/og-image-1200x630.png', request.url), 302),
    },
  },
})
