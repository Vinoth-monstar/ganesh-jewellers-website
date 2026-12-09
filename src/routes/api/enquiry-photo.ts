import { createFileRoute } from '@tanstack/react-router'
import { adminIdentity } from '@/lib/admin.server'
import { getDb } from '@/lib/db'
import { enquiries } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getEnquiryPhotoStore } from '@/lib/enquiry-storage.server'
import type { PhotoRecord } from '@/lib/inputs'
export const Route = createFileRoute('/api/enquiry-photo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const identity = await adminIdentity()
        if (!identity?.isAdmin)
          return new Response('Administrator access is required.', {
            status: 403,
          })
        const url = new URL(request.url)
        const id = url.searchParams.get('id')
        const position = url.searchParams.get('photo')
        if (!id || !position || !/^[0-2]$/.test(position))
          return new Response('Photo unavailable.', { status: 404 })
        const db = await getDb()
        const row = await db
          .select({ photos: enquiries.photos })
          .from(enquiries)
          .where(eq(enquiries.id, id))
          .get()
        const photo = row
          ? (JSON.parse(row.photos) as PhotoRecord[])[Number(position)]
          : undefined
        if (!photo) return new Response('Photo unavailable.', { status: 404 })
        const storage = await getEnquiryPhotoStore()
        const file = await storage.get(photo.key)
        if (!file) return new Response('Photo unavailable.', { status: 404 })
        return new Response(file.body, {
          headers: {
            'content-type': photo.type,
            'content-disposition': `attachment; filename="design-${Number(position) + 1}.${photo.type === 'image/heic' ? 'heic' : photo.type === 'image/png' ? 'png' : 'jpg'}"`,
            'cache-control': 'private, no-store',
            'x-content-type-options': 'nosniff',
          },
        })
      },
    },
  },
})
