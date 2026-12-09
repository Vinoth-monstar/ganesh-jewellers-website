import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import {
  isReopeningPeriod,
  lookingForOptions,
  golden9Message,
  shop,
  whatsappUrl,
} from '../src/content/site'
import { deliverEnquiryNotification } from '../src/lib/enquiry-notifications.server'
import { enquiryInput, ratesInput } from '../src/lib/inputs'
import type { Enquiry } from '../src/db/schema'

const taskEnvKeys = [
  'RESEND_API_KEY',
  'ENQUIRY_FROM_EMAIL',
  'ENQUIRY_TO_EMAIL',
  'ENQUIRY_CC_EMAIL',
  'MONSTARX_STORAGE_URL',
  'MONSTARX_DATA_TOKEN',
] as const
const originalEnv = Object.fromEntries(
  taskEnvKeys.map((key) => [key, process.env[key]]),
)
const originalFetch = globalThis.fetch
const enquiry: Enquiry = {
  id: '8d440fc2-6031-4e13-802c-98bc09edf39c',
  receiptHash: 'private',
  name: 'Test Customer',
  phone: '+919000000000',
  lookingFor: 'Custom design',
  message: 'Please make this design.',
  photos: '[]',
  status: 'new',
  notificationStatus: 'pending',
  createdAt: '2026-12-09T06:00:00Z',
}
afterEach(() => {
  globalThis.fetch = originalFetch
  for (const key of taskEnvKeys) {
    if (originalEnv[key] === undefined) delete process.env[key]
    else process.env[key] = originalEnv[key]
  }
})
function configureMail() {
  process.env.RESEND_API_KEY = 'local-test-key'
  process.env.ENQUIRY_FROM_EMAIL = 'Ganesh Jewellers <website@example.test>'
  process.env.ENQUIRY_TO_EMAIL = 'shop@example.test'
  process.env.ENQUIRY_CC_EMAIL = 'copy@example.test'
}

test('reopening notices end at midnight IST on 14 December, independently of host timezone', () => {
  assert.equal(isReopeningPeriod(Date.parse('2026-12-13T23:59:59+05:30')), true)
  assert.equal(
    isReopeningPeriod(Date.parse('2026-12-14T00:00:00+05:30')),
    false,
  )
  assert.equal(isReopeningPeriod(Date.parse('2026-12-14T12:00:00Z')), false)
})
test('Golden 9 opens the configured WhatsApp number with the exact approved message', () => {
  const url = new URL(whatsappUrl(golden9Message))
  assert.equal(url.pathname, `/${shop.whatsapp}`)
  assert.equal(
    url.searchParams.get('text'),
    'Hi Ganesh Jewellers, please tell me when the Golden 9 savings plan opens.',
  )
  assert.equal(lookingForOptions.includes('Gold coins'), true)
  assert.equal(lookingForOptions.includes('Golden 9 savings plan'), true)
})
test('new enquiry categories pass server validation and old savings wording is rejected', () => {
  for (const lookingFor of ['Gold coins', 'Golden 9 savings plan'])
    assert.equal(
      enquiryInput.safeParse({
        name: 'Customer',
        phone: '+91 90000 00000',
        lookingFor,
        message: '',
      }).success,
      true,
    )
  assert.equal(
    enquiryInput.safeParse({
      name: 'Customer',
      phone: '9000000000',
      lookingFor: 'Gold savings',
      message: '',
    }).success,
    false,
  )
})
test('manual rates reject zero, missing values and 24K below 22K', () => {
  for (const data of [
    { gold22: '0', gold24: '2', silver: '1' },
    { gold22: '2', gold24: '1', silver: '1' },
    { gold22: '1', gold24: '2', silver: '' },
  ])
    assert.equal(ratesInput.safeParse(data).success, false)
  assert.equal(
    ratesInput.safeParse({ gold22: '1.25', gold24: '2.50', silver: '0.50' })
      .success,
    true,
  )
})
test('missing mail configuration does not attempt external delivery', async () => {
  delete process.env.RESEND_API_KEY
  globalThis.fetch = async () => {
    throw new Error('Unexpected external request')
  }
  assert.equal(await deliverEnquiryNotification(enquiry), 'not_configured')
})
test('notification sends actual photo bytes, shop recipient, CC and a stable idempotency key', async () => {
  configureMail()
  process.env.MONSTARX_STORAGE_URL = 'https://storage.example.test'
  process.env.MONSTARX_DATA_TOKEN = 'local-storage-key'
  const photoBytes = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
  const requests: { url: string; init: RequestInit }[] = []
  globalThis.fetch = async (url, init = {}) => {
    requests.push({ url: String(url), init })
    if (String(url).startsWith('https://storage.example.test/objects/'))
      return new Response(photoBytes, {
        headers: { 'content-type': 'image/png' },
      })
    assert.equal(String(url), 'https://api.resend.com/emails')
    return Response.json({ id: 'local-email-id' })
  }
  const withPhoto = {
    ...enquiry,
    photos: JSON.stringify([
      {
        key: `enquiries/${enquiry.id}/photo.png`,
        name: 'inspiration.png',
        size: photoBytes.length,
        type: 'image/png',
      },
    ]),
  }
  assert.equal(await deliverEnquiryNotification(withPhoto), 'sent')
  const mail = requests[1]
  const payload = JSON.parse(String(mail.init.body))
  assert.deepEqual(payload.to, ['shop@example.test'])
  assert.deepEqual(payload.cc, ['copy@example.test'])
  assert.equal(
    payload.attachments[0].content,
    Buffer.from(photoBytes).toString('base64'),
  )
  assert.equal(payload.attachments[0].filename, 'design-1.png')
  assert.equal(
    new Headers(mail.init.headers).get('Idempotency-Key'),
    `enquiry/${enquiry.id}`,
  )
  assert.match(payload.text, /\+919000000000/)
})
test('provider rejection is reported instead of claiming delivery', async () => {
  configureMail()
  globalThis.fetch = async () =>
    Response.json({ message: 'Rejected' }, { status: 422 })
  await assert.rejects(deliverEnquiryNotification(enquiry), /not confirmed/)
})
