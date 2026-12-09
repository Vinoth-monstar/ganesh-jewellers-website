import { createFileRoute, Link } from '@tanstack/react-router'
export const Route = createFileRoute('/admin/')({ component: LaunchNotes })
function LaunchNotes() {
  return (
    <article className="max-w-4xl pb-12">
      <p className="eyebrow">Being Social · Launch handover</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
        Showroom website launch notes
      </h1>
      <p className="body-copy mt-5">
        The photo-free December launch uses the approved logos, founder story,
        six-step timeline, four family cards and Golden 9 announcement. The
        store opens on Sunday 13 December 2026. Family photo hotspots are
        retained in the project and switched off.
      </p>
      <section className="admin-card mt-8">
        <h2 className="font-serif text-3xl">Daily rates</h2>
        <p className="mt-4 leading-7">
          Enter the shop-approved 22K, 24K and silver prices per gram in{' '}
          <Link to="/admin/rates" className="underline">
            Daily rates
          </Link>
          . Shop rates take precedence until updated or removed. When no shop
          rates are saved, the website can show indicative GoldAPI international
          market rates in INR, not Mumbai shop quotes. The website shows an IST
          timestamp and keeps the last available market rates if the feed is
          unavailable. Configure GOLDAPI_API_KEY in Backend → Secrets; if no
          valid rates are available, visitors see the contact fallback.
        </p>
      </section>
      <section className="mt-9">
        <h2 className="font-serif text-3xl">Enquiry delivery</h2>
        <p className="mt-4 leading-7">
          Enquiries are saved in the{' '}
          <Link
            to="/admin/enquiries"
            search={{ page: 1 }}
            className="underline"
          >
            private inbox
          </Link>{' '}
          before email is attempted. Photos use the private ENQUIRY_PHOTOS R2
          bucket on Cloudflare, or the existing MonstarX storage service in
          managed previews. Only authorised staff can download them.
        </p>
        <p className="mt-4 leading-7">
          Set RESEND_API_KEY, ENQUIRY_FROM_EMAIL (a verified sender),
          ENQUIRY_TO_EMAIL and ENQUIRY_CC_EMAIL to enable email notifications
          with photo attachments. The shop recipient is
          contact@ganeshjewellers.com. Delivery status appears on every inbox
          record; an email failure does not undo the saved enquiry. Google Sheet
          delivery is not enabled.
        </p>
      </section>
      <section className="mt-9">
        <h2 className="font-serif text-3xl">Launch checks</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 leading-7">
          <li>
            The opening strip and showroom pill end at midnight IST on 14
            December 2026.
          </li>
          <li>
            Before deploying, create the private R2 bucket named in
            wrangler.jsonc and configure mail secrets. Verify an enquiry with a
            photo in both inboxes.
          </li>
          <li>
            Configure PUBLIC_HCAPTCHA_SITE_KEY and HCAPTCHA_SECRET together,
            with CAPTCHA_HOSTNAME set to the production hostname.
          </li>
          <li>
            Confirm the production website address and indexing policy. Staff
            pages stay excluded from search.
          </li>
          <li>
            Confirm the WhatsApp number and Google Business Profile hours with
            the family. Tamil wording and future family/showroom photos are
            optional follow-ups.
          </li>
          <li>
            Golden 9 details remain provisional; do not add prices or terms
            before approval.
          </li>
        </ul>
      </section>
      <section className="mt-9">
        <h2 className="font-serif text-3xl">Conversion reporting</h2>
        <p className="mt-4 leading-7">
          PUBLIC_GA_MEASUREMENT_ID enables public-page reporting for
          whatsapp_click, call_click, form_submit, directions_click and
          rates_section_view. Enquiry content and staff pages are excluded.
          Confirm the visitor privacy notice and consent policy before
          activation.
        </p>
      </section>
    </article>
  )
}
