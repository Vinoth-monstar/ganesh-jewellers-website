import { currentUser } from '@/lib/session.server'
import { getDb } from '@/lib/db'
import { user } from '@/db/schema'
import { eq } from 'drizzle-orm'
export async function adminIdentity() {
  const identity = await currentUser()
  if (!identity) return null
  const db = await getDb()
  const saved = await db.select({ role: user.role, banned: user.banned }).from(user).where(eq(user.id, identity.id)).get()
  return { ...identity, isAdmin: saved?.role?.split(',').includes('admin') === true && !saved.banned }
}
export async function requireAdmin() {
  const identity = await adminIdentity()
  if (!identity?.isAdmin) throw new Error('Administrator access is required.')
  return identity
}
