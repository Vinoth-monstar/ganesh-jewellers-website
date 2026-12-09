import { getDb } from '@/lib/db'
import { enquiryLimits } from '@/db/schema'
import { sql } from 'drizzle-orm'
import { getRequestHeaders } from '@tanstack/react-start/server'

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}
export async function withinLimit(key: string, max: number) {
  const db = await getDb()
  const bucket = Math.floor(Date.now() / 3600000)
  const result = await db.insert(enquiryLimits).values({ id: `${key}:${bucket}`, count: 1, expiresAt: (bucket + 1) * 3600000 }).onConflictDoUpdate({ target: enquiryLimits.id, set: { count: sql`${enquiryLimits.count} + 1` }, setWhere: sql`${enquiryLimits.count} < ${max}` }).returning({ count: enquiryLimits.count })
  return result.length > 0
}
export async function requestBucket() {
  const ip = getRequestHeaders().get('cf-connecting-ip')
  return ip ? `ip:${await digest(ip)}` : 'preview-anonymous'
}
export function imageType(bytes: Uint8Array): { type: string; extension: string } | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { type: 'image/jpeg', extension: 'jpg' }
  if ([137,80,78,71,13,10,26,10].every((n, i) => bytes[i] === n)) return { type: 'image/png', extension: 'png' }
  const header = new TextDecoder().decode(bytes.slice(4, 40))
  if (header.startsWith('ftyp') && /heic|heix|hevc|hevx|mif1|msf1/.test(header)) return { type: 'image/heic', extension: 'heic' }
  return null
}
