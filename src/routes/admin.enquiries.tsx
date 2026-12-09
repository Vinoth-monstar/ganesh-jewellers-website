import {
  createFileRoute,
  Link,
  stripSearchParams,
} from '@tanstack/react-router'
import { Download, Inbox, Phone } from 'lucide-react'
import { getInbox } from '@/server/admin'
import { useAction } from '@/lib/actions'

const defaults = { page: 1 }
export const Route = createFileRoute('/admin/enquiries')({
  validateSearch: (search: Record<string, unknown>) => ({
    page: Math.min(100000, Math.max(1, Math.floor(Number(search.page) || 1))),
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => getInbox({ data: deps }),
  component: EnquiryInbox,
  pendingComponent: () => (
    <p role="status" className="alert">
      Loading secure enquiries…
    </p>
  ),
  errorComponent: () => (
    <div className="alert" role="alert">
      <h1 className="font-serif text-3xl">The inbox is unavailable</h1>
      <p className="mt-3">
        We could not load saved enquiries. No records have been changed. Return
        to the desk and try again later.
      </p>
      <Link to="/admin" className="mt-4 inline-block underline">
        Back to the desk
      </Link>
    </div>
  ),
})

function EnquiryInbox() {
  const { rows, total, page, totalPages } = Route.useLoaderData()
  const refresh = useAction(getInbox)
  return (
    <div className="max-w-4xl min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="eyebrow">Private showroom desk</p>
          <h1 className="mt-3 font-serif text-5xl">Enquiry inbox</h1>
          <p className="body-copy mt-4">
            {total} saved {total === 1 ? 'enquiry' : 'enquiries'} · newest first
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          disabled={!refresh.ready || refresh.pending}
          onClick={() => refresh.run({ data: { page } })}
        >
          {refresh.pending ? 'Refreshing inbox…' : 'Refresh inbox'}
        </button>
      </div>
      <div className="alert mt-6">
        Enquiries and private photos are saved here. Email delivery status is
        shown on each record. Reply directly by phone or WhatsApp.
      </div>
      {refresh.error && (
        <p role="alert" className="alert mt-4">
          {refresh.error}
        </p>
      )}
      {rows.length ? (
        <div className="mt-7 space-y-5">
          {rows.map((row) => (
            <article
              key={row.id}
              className="admin-card min-w-0 [overflow-wrap:anywhere]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl">{row.name}</h2>
                  <p className="mt-1 text-sm text-maroon">{row.lookingFor}</p>
                </div>
                <time dateTime={row.createdAt} className="text-xs text-deep/70">
                  {new Intl.DateTimeFormat('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(row.createdAt))}{' '}
                  IST
                </time>
              </div>
              <p className="mt-5 whitespace-pre-wrap text-sm leading-7">
                {row.message || 'No additional message.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={`tel:${row.phone}`} className="btn btn-outline">
                  <Phone size={15} />
                  {row.phone}
                </a>
                <a
                  href={`https://wa.me/${row.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hello, thank you for your enquiry to Ganesh Jewellers.')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-maroon"
                >
                  Reply on WhatsApp
                </a>
              </div>
              {row.photos.length > 0 ? (
                <div className="mt-5 border-t border-gold/30 pt-4">
                  <h3 className="text-sm font-semibold">Design photos</h3>
                  <ul className="mt-3 space-y-2">
                    {row.photos.map((photo) => (
                      <li key={photo.url}>
                        <a
                          href={photo.url}
                          className="inline-flex max-w-full items-start gap-2 text-sm text-maroon underline underline-offset-4"
                        >
                          <Download size={15} className="mt-1 shrink-0" />
                          <span className="min-w-0">
                            {photo.name || 'Download design photo'}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 text-xs text-deep/65">
                  No design photos attached.
                </p>
              )}
              <p className="mt-5 text-xs text-maroon">
                Email:{' '}
                {row.notificationStatus === 'sent'
                  ? 'Sent to the shop and copy address'
                  : row.notificationStatus === 'failed'
                    ? 'Delivery failed — follow up from this inbox'
                    : row.notificationStatus === 'pending'
                      ? 'Delivery needs confirmation'
                      : 'Mail provider is not configured'}
              </p>
              <p className="mt-5 text-[10px] text-deep/65">
                Enquiry reference: {row.id}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-card mt-7 py-12 text-center">
          <Inbox className="mx-auto text-maroon" size={30} strokeWidth={1} />
          <h2 className="mt-4 font-serif text-3xl">
            {total ? 'No enquiries on this page' : 'Your inbox is ready'}
          </h2>
          <p className="body-copy mt-3">
            {total
              ? 'Choose an earlier page to see saved enquiries.'
              : 'Customer enquiries will appear here after they are submitted on the website.'}
          </p>
          <Link to="/" hash="contact" className="btn btn-outline mt-6">
            Open the enquiry form
          </Link>
        </div>
      )}
      <nav
        aria-label="Enquiry pages"
        className="mt-7 flex flex-wrap items-center justify-between gap-4 text-sm"
      >
        {page > 1 ? (
          <Link
            to="/admin/enquiries"
            search={{ page: Math.min(page - 1, totalPages) }}
            className="btn btn-outline"
          >
            Previous page
          </Link>
        ) : (
          <span />
        )}
        <span>
          Page {page} of {totalPages}
        </span>
        {page < totalPages ? (
          <Link
            to="/admin/enquiries"
            search={{ page: page + 1 }}
            className="btn btn-outline"
          >
            Next page
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  )
}
