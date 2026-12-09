import { shop } from '@/content/site'
import { Buffer } from 'node:buffer'
import { z } from 'zod'
import { getEnquiryPhotoStore } from './enquiry-storage.server'
import type { Enquiry } from '@/db/schema'
import type { PhotoRecord } from './inputs'

export type NotificationStatus = 'sent' | 'failed' | 'not_configured'
export function notificationConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY &&
    process.env.ENQUIRY_FROM_EMAIL &&
    process.env.ENQUIRY_CC_EMAIL,
  )
}

// Notification delivery is separate from persistence: a provider outage must
// never erase a saved enquiry or invite another customer submission.
export async function deliverEnquiryNotification(
  enquiry: Enquiry,
): Promise<NotificationStatus> {
  if (!notificationConfigured()) return 'not_configured'
  const to = z
    .email()
    .parse(process.env.ENQUIRY_TO_EMAIL || 'contact@ganeshjewellers.com')
  const cc = z.email().parse(process.env.ENQUIRY_CC_EMAIL)
  const attachments: { filename: string; content: string }[] = []
  const photos = JSON.parse(enquiry.photos) as PhotoRecord[]
  if (photos.length) {
    const storage = await getEnquiryPhotoStore()
    for (const [index, photo] of photos.entries()) {
      const stored = await storage.get(photo.key)
      if (!stored) throw new Error('An enquiry attachment is unavailable.')
      const bytes = await new Response(stored.body).arrayBuffer()
      const extension =
        photo.type === 'image/png'
          ? 'png'
          : photo.type === 'image/heic'
            ? 'heic'
            : 'jpg'
      attachments.push({
        filename: `design-${index + 1}.${extension}`,
        content: Buffer.from(bytes).toString('base64'),
      })
    }
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'content-type': 'application/json',
      'Idempotency-Key': `enquiry/${enquiry.id}`,
    },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL,
      to: [to],
      cc: [cc],
      subject: `Ganesh Jewellers: ${enquiry.lookingFor}`,
      text: `New website enquiry\n\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nLooking for: ${enquiry.lookingFor}\n\n${enquiry.message || 'No additional message.'}\n\nReference: ${enquiry.id}\nReceived: ${enquiry.createdAt}\nDesign photographs: ${photos.length}\n\nVisit ${shop.name}\n${shop.address}\n${shop.landmark}\n${shop.hours} · Closed on Mondays`,
      ...(attachments.length ? { attachments } : {}),
    }),
    signal: AbortSignal.timeout(15000),
  })
  const result = (await response.json()) as { id?: string }
  if (!response.ok || !result.id)
    throw new Error(`Enquiry email was not confirmed (${response.status}).`)
  return 'sent'
}
