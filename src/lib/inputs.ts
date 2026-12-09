import { z } from 'zod'
import { lookingForOptions } from '@/content/site'
const money = z.string().trim().regex(/^\d{1,7}(\.\d{1,2})?$/, 'Enter a positive rupee amount with up to two decimal places.').refine(v => Number(v) > 0, 'Enter a rate greater than ₹0.')
export const ratesInput = z.object({ gold22: money, gold24: money, silver: money }).refine(v => Number(v.gold24) >= Number(v.gold22), { message: '24K gold must be at least the 22K rate.', path: ['gold24'] })
export const enquiryInput = z.object({
  name: z.string().trim().min(2, 'Enter your name (at least 2 characters).').max(100, 'Keep your name within 100 characters.'),
  phone: z.string().transform(v => v.replace(/[\s()-]/g, '').replace(/^(\+91|91)(?=\d{10}$)/, '')).pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.')),
  lookingFor: z.enum(lookingForOptions, { error: 'Choose what you are looking for.' }),
  message: z.string().trim().max(3000, 'Keep your message within 3,000 characters.'),
})
export const inboxInput = z.object({ page: z.number().int().min(1).max(100000) })
export const loginInput = z.object({ email: z.email('Enter a valid email address.'), password: z.string().min(1, 'Enter your password.') })
export type PhotoRecord = { key: string; name: string; type: string; size: number }
export const photoLimit = 10 * 1024 * 1024
export function photoProblem(files: { name: string; size: number; type: string }[]): string | null {
  if (files.length > 3) return 'Choose up to 3 design photos.'
  for (const file of files) {
    if (!file.size || file.size > photoLimit) return 'Each photo must be between 1 byte and 10 MB.'
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !['jpg', 'jpeg', 'png', 'heic', 'heif'].includes(extension) || !['image/jpeg', 'image/png', 'image/heic', 'image/heif', ''].includes(file.type)) return 'Choose JPG, PNG or HEIC photos.'
  }
  return null
}
export const formatRate = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(paise / 100)
export const istTime = (iso: string) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso))
