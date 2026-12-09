// Enquiry photographs use the app's private R2 bucket on Workers, with the
// existing MonstarX storage service retained as a fallback for managed previews.
import { storage } from './storage'

type PhotoObject = {
  body: ReadableStream<Uint8Array>
  size: number
  httpMetadata?: { contentType?: string }
}
type PhotoBucket = {
  put(
    key: string,
    body: ArrayBuffer,
    options: { httpMetadata: { contentType: string } },
  ): Promise<unknown>
  get(key: string): Promise<PhotoObject | null>
  delete(key: string): Promise<void>
}
async function bucket(): Promise<PhotoBucket | null> {
  try {
    const specifier = 'cloudflare:workers'
    const { env } = (await import(/* @vite-ignore */ specifier)) as {
      env?: { ENQUIRY_PHOTOS?: PhotoBucket }
    }
    return env?.ENQUIRY_PHOTOS ?? null
  } catch {
    return null
  }
}
export async function getEnquiryPhotoStore() {
  const r2 = await bucket()
  if (!r2) {
    if (!process.env.MONSTARX_STORAGE_URL || !process.env.MONSTARX_DATA_TOKEN)
      throw new Error(
        'Photo storage is unavailable. Remove the photos and send your enquiry, or send them on WhatsApp.',
      )
    return storage
  }
  return {
    async put(
      key: string,
      bytes: ArrayBuffer,
      options: { contentType: string },
    ) {
      await r2.put(key, bytes, {
        httpMetadata: { contentType: options.contentType },
      })
      return { key, size: bytes.byteLength }
    },
    async get(key: string) {
      const photo = await r2.get(key)
      return photo
        ? {
            body: photo.body,
            contentType:
              photo.httpMetadata?.contentType ?? 'application/octet-stream',
            size: photo.size,
          }
        : null
    },
    async delete(key: string) {
      await r2.delete(key)
    },
  }
}
