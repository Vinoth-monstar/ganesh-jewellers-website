import { createServerFn } from '@tanstack/react-start'
import { adminIdentity, requireAdmin } from '@/lib/admin.server'
import { getDb } from '@/lib/db'
import { enquiries } from '@/db/schema'
import { count, desc } from 'drizzle-orm'
import { inboxInput } from '@/lib/inputs'
import { validateInput } from '@/lib/monstarx/validation'
export const getAdminIdentity = createServerFn({ method: 'GET' }).handler(async () => adminIdentity())
export const getInbox = createServerFn({ method: 'GET' }).validator((input: unknown) => input).handler(async ({ data }) => {
  await requireAdmin()
  const checked = validateInput(inboxInput, data)
  if (!checked.ok) throw new Error('Choose a valid inbox page.')
  const db = await getDb()
  const pageSize = 20
  const { page } = checked.data
  const [rows, totals] = await Promise.all([
    db.select({ id: enquiries.id, name: enquiries.name, phone: enquiries.phone, lookingFor: enquiries.lookingFor, message: enquiries.message, photos: enquiries.photos, createdAt: enquiries.createdAt, notificationStatus: enquiries.notificationStatus }).from(enquiries).orderBy(desc(enquiries.createdAt), desc(enquiries.id)).limit(pageSize).offset((page - 1) * pageSize),
    db.select({ total: count() }).from(enquiries),
  ])
  return {
    rows: rows.map(row => ({ ...row, photos: (JSON.parse(row.photos) as { name: string }[]).map((photo, index) => ({ name: photo.name, url: `/api/enquiry-photo?id=${encodeURIComponent(row.id)}&photo=${index}` })) })),
    total: totals[0]?.total ?? 0,
    page,
    totalPages: Math.max(1, Math.ceil((totals[0]?.total ?? 0) / pageSize)),
  }
})
