import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { getEnquiryPhotoStore } from '@/lib/enquiry-storage.server'
import {
  deliverEnquiryNotification,
  notificationConfigured,
} from '@/lib/enquiry-notifications.server'
import { enquiries, enquiryAttempts } from '@/db/schema'
import { enquiryInput, photoProblem } from '@/lib/inputs'
import type { PhotoRecord } from '@/lib/inputs'
import { validateInput, invalidInput } from '@/lib/monstarx/validation'
import {
  digest,
  imageType,
  requestBucket,
  withinLimit,
} from '@/lib/enquiry.server'

const receiptInput = z.object({
  id: z.uuid('Start a new enquiry from this page.'),
  receipt: z
    .string()
    .regex(/^[a-f0-9]{64}$/, 'Start a new enquiry from this page.'),
})

export const prepareEnquiry = createServerFn({ method: 'POST' })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const checked = validateInput(receiptInput, data)
    if (!checked.ok) return { error: checked.error }
    const { id, receipt } = checked.data
    try {
      const db = await getDb()
      const receiptHash = await digest(receipt)
      const existing = await db
        .select()
        .from(enquiryAttempts)
        .where(eq(enquiryAttempts.id, id))
        .get()
      if (existing && existing.receiptHash !== receiptHash)
        return {
          error:
            'This enquiry session is unavailable. Please message the shop instead.',
        }
      if (!existing) {
        if (!(await withinLimit(`start:${await requestBucket()}`, 120)))
          return {
            error:
              'There have been too many requests. Please contact the shop by WhatsApp or phone.',
          }
        await db
          .insert(enquiryAttempts)
          .values({
            id,
            receiptHash,
            state: 'ready',
            createdAt: new Date().toISOString(),
          })
          .onConflictDoNothing()
        const saved = await db
          .select()
          .from(enquiryAttempts)
          .where(eq(enquiryAttempts.id, id))
          .get()
        if (saved?.receiptHash !== receiptHash)
          return {
            error:
              'This enquiry session is unavailable. Please message the shop instead.',
          }
      }
      const siteKey = process.env.PUBLIC_HCAPTCHA_SITE_KEY ?? ''
      const captchaConfigured = Boolean(siteKey && process.env.HCAPTCHA_SECRET)
      if (!!siteKey !== !!process.env.HCAPTCHA_SECRET)
        return {
          error:
            'The enquiry security check is being updated. Please WhatsApp or call the shop.',
        }
      return {
        ready: true,
        siteKey: captchaConfigured ? siteKey : '',
        restored: !!existing,
      }
    } catch (error) {
      console.error('Enquiry preparation unavailable', error)
      return {
        error:
          'The enquiry form is temporarily unavailable. Please WhatsApp or call us.',
      }
    }
  })

export const checkEnquiry = createServerFn({ method: 'POST' })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const checked = validateInput(receiptInput, data)
    if (!checked.ok) return { error: checked.error }
    try {
      const db = await getDb()
      const receiptHash = await digest(checked.data.receipt)
      const attempt = await db
        .select()
        .from(enquiryAttempts)
        .where(
          and(
            eq(enquiryAttempts.id, checked.data.id),
            eq(enquiryAttempts.receiptHash, receiptHash),
          ),
        )
        .get()
      if (!attempt) return { state: 'unavailable' as const }
      const saved = await db
        .select({ id: enquiries.id, name: enquiries.name })
        .from(enquiries)
        .where(
          and(
            eq(enquiries.id, attempt.id),
            eq(enquiries.receiptHash, receiptHash),
          ),
        )
        .get()
      return saved
        ? { state: 'saved' as const, name: saved.name, id: saved.id }
        : {
            state:
              attempt.state === 'processing'
                ? ('processing' as const)
                : ('not_saved' as const),
          }
    } catch (error) {
      console.error('Enquiry receipt check unavailable', error)
      return {
        error:
          'We cannot check the saved enquiry yet. Please wait and check again, or contact the shop.',
      }
    }
  })

export const submitEnquiry = createServerFn({ method: 'POST' })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    if (!(data instanceof FormData))
      return { error: 'Please use the enquiry form.' }
    const checked = validateInput(
      enquiryInput,
      Object.fromEntries(
        ['name', 'phone', 'lookingFor', 'message'].map((k) => [k, data.get(k)]),
      ),
    )
    if (!checked.ok) return { error: checked.error }
    const receipt = validateInput(receiptInput, {
      id: data.get('id'),
      receipt: data.get('receipt'),
    })
    if (!receipt.ok) return { error: receipt.error }
    const files = data
      .getAll('photos')
      .filter((v): v is File => typeof v !== 'string')
    const problem = photoProblem(files)
    if (problem)
      return { error: invalidInput(problem, { photos: problem }).error }
    if (data.get('website'))
      return { error: 'Please leave the website field empty.' }
    const { id } = receipt.data
    const db = await getDb()
    const receiptHash = await digest(receipt.data.receipt)
    const attempt = await db
      .select()
      .from(enquiryAttempts)
      .where(
        and(
          eq(enquiryAttempts.id, id),
          eq(enquiryAttempts.receiptHash, receiptHash),
        ),
      )
      .get()
    if (!attempt)
      return {
        error:
          'Please reopen the website to start an enquiry, or contact the shop.',
      }
    const previous = await db
      .select({ id: enquiries.id, name: enquiries.name })
      .from(enquiries)
      .where(and(eq(enquiries.id, id), eq(enquiries.receiptHash, receiptHash)))
      .get()
    if (previous) return { saved: true, name: previous.name, id }
    const age = Date.now() - new Date(attempt.createdAt).getTime()
    if (age < 2500)
      return {
        error: 'Please take a moment to review your enquiry, then send it.',
      }
    if (age > 24 * 3600000)
      return {
        error:
          'This enquiry session has expired. Please contact us on WhatsApp or reopen the website.',
      }
    if (attempt.state !== 'ready')
      return {
        error:
          'This enquiry is already being processed. Check its saved status below before sending anything else.',
      }
    if (process.env.HCAPTCHA_SECRET || process.env.PUBLIC_HCAPTCHA_SITE_KEY) {
      if (!process.env.HCAPTCHA_SECRET || !process.env.PUBLIC_HCAPTCHA_SITE_KEY)
        return {
          error:
            'The enquiry security check is being updated. Please contact the shop.',
        }
      const token = data.get('captcha')
      if (typeof token !== 'string' || !token || token.length > 10000)
        return {
          error: invalidInput('Complete the security check before sending.', {
            captcha: 'Complete the security check.',
          }).error,
        }
      try {
        const response = await fetch('https://api.hcaptcha.com/siteverify', {
          method: 'POST',
          body: new URLSearchParams({
            secret: process.env.HCAPTCHA_SECRET,
            response: token,
            sitekey: process.env.PUBLIC_HCAPTCHA_SITE_KEY,
          }),
          signal: AbortSignal.timeout(10000),
        })
        const result = (await response.json()) as {
          success?: boolean
          hostname?: string
        }
        if (
          !response.ok ||
          !result.success ||
          (process.env.CAPTCHA_HOSTNAME &&
            result.hostname !== process.env.CAPTCHA_HOSTNAME)
        )
          return {
            error: invalidInput(
              'The security check expired. Complete it again.',
              { captcha: 'Complete the security check again.' },
            ).error,
          }
      } catch {
        return {
          error:
            'The security check is unavailable. Please contact us by WhatsApp or phone.',
        }
      }
    }
    const prepared: {
      bytes: ArrayBuffer
      type: string
      extension: string
      name: string
    }[] = []
    for (const file of files) {
      const bytes = await file.arrayBuffer()
      const detected = imageType(new Uint8Array(bytes).slice(0, 64))
      if (!detected)
        return {
          error: invalidInput(
            'One photo could not be read. Choose a JPG, PNG or HEIC photo.',
            { photos: 'Choose readable JPG, PNG or HEIC photos.' },
          ).error,
        }
      prepared.push({ bytes, ...detected, name: file.name.slice(0, 150) })
    }
    const storage = prepared.length
      ? await getEnquiryPhotoStore().catch(() => null)
      : null
    if (prepared.length && !storage)
      return {
        error:
          'Photo storage is unavailable. Remove the photos and send your enquiry, or send them on WhatsApp.',
      }
    const claimed = await db
      .update(enquiryAttempts)
      .set({ state: 'processing' })
      .where(
        and(
          eq(enquiryAttempts.id, id),
          eq(enquiryAttempts.state, 'ready'),
          eq(enquiryAttempts.receiptHash, receiptHash),
        ),
      )
      .returning({ id: enquiryAttempts.id })
    if (!claimed.length)
      return {
        error:
          'This enquiry is already being processed. Check its saved status below.',
      }
    const photos: PhotoRecord[] = []
    let insertStarted = false
    try {
      const phoneKey = await digest(checked.data.phone)
      if (
        !(await withinLimit(`phone:${phoneKey}`, 3)) ||
        !(await withinLimit(`send:${await requestBucket()}`, 30))
      ) {
        await db
          .update(enquiryAttempts)
          .set({ state: 'blocked' })
          .where(eq(enquiryAttempts.id, id))
        return {
          error:
            'You have sent several enquiries recently. Please call or WhatsApp us to continue.',
        }
      }
      for (const photo of prepared) {
        const stored = await storage!.put(
          `enquiries/${id}/${crypto.randomUUID()}.${photo.extension}`,
          photo.bytes,
          { contentType: photo.type },
        )
        photos.push({
          key: stored.key,
          type: photo.type,
          size: stored.size,
          name: photo.name,
        })
      }
      insertStarted = true
      await db
        .insert(enquiries)
        .values({
          id,
          receiptHash,
          ...checked.data,
          phone: `+91${checked.data.phone}`,
          photos: JSON.stringify(photos),
          status: 'new',
          notificationStatus: notificationConfigured()
            ? 'pending'
            : 'not_configured',
          createdAt: new Date().toISOString(),
        })
      await db
        .update(enquiryAttempts)
        .set({ state: 'saved' })
        .where(eq(enquiryAttempts.id, id))
      // The enquiry is committed before attempting optional email delivery.
      try {
        const saved = await db
          .select()
          .from(enquiries)
          .where(eq(enquiries.id, id))
          .get()
        if (saved) {
          const notificationStatus = await deliverEnquiryNotification(
            saved,
          ).catch((error) => {
            console.error('Saved enquiry email needs attention', error)
            return 'failed' as const
          })
          await db
            .update(enquiries)
            .set({ notificationStatus })
            .where(eq(enquiries.id, id))
        }
      } catch (error) {
        console.error(
          'Saved enquiry notification status could not be updated',
          error,
        )
      }
      return { saved: true, name: checked.data.name, id }
    } catch (error) {
      console.error('Enquiry save outcome needs checking', error)
      if (!insertStarted) {
        for (const photo of photos)
          await storage?.delete(photo.key).catch(() => {})
        await db
          .update(enquiryAttempts)
          .set({ state: 'ready' })
          .where(eq(enquiryAttempts.id, id))
          .catch(() => {})
        return {
          error:
            'Your enquiry was not saved. Please check your photos and try again, or send them on WhatsApp.',
        }
      }
      // Once an insert starts its outcome can be uncertain; receipt checks reconcile it.

      return {
        error:
          'We could not confirm your enquiry. Check the saved status below before sending it again.',
      }
    }
  })
