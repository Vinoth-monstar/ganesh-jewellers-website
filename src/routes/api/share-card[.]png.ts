import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/share-card.png')({ server: { handlers: { GET: async () => {
  const { makeShareCard } = await import('@/lib/share-card.server')
  const image = await makeShareCard()
  return new Response(image.buffer, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' } })
} } } })
