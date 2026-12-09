import { useState } from 'react'
import {
  ArrowUpRight,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react'
import { SectionLabel, TempleMotif } from './Brand'
import { directionsUrl, shop, whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'
export function Visit() {
  const [loaded, setLoaded] = useState(false)
  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(`Ganesh Jewellers, ${shop.address}`)}&output=embed`
  return (
    <section id="visit" className="section-space">
      <div className="page-width grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionLabel>Find us</SectionLabel>
          <h2 className="section-title mt-5">Come visit us</h2>
          <p className="body-copy mt-5 max-w-md">
            See and try our ready pieces in person. Bring the family and take
            your time.
          </p>
          <div className="mt-8 space-y-6">
            <div className="flex gap-4">
              <MapPin className="mt-1 shrink-0 text-maroon" size={20} />
              <div>
                <h3 className="font-serif text-2xl">Ganesh Jewellers</h3>
                <p className="mt-2 max-w-sm text-sm leading-7">
                  {shop.address}
                </p>
                <p className="mt-2 text-xs text-maroon">{shop.landmark}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock3 className="mt-1 shrink-0 text-maroon" size={20} />
              <div className="text-sm">
                <p>{shop.hours} · Closed on Mondays</p>
              </div>
            </div>
            <div className="flex items-start gap-4 text-sm text-maroon">
              <Phone size={20} className="mt-1 shrink-0" />
              <div className="flex flex-wrap gap-x-2 gap-y-1">
                <a
                  href={shop.tel}
                  className="underline underline-offset-4"
                  onClick={() => track('call_click', 'visit')}
                >
                  {shop.phone}
                </a>
                <span>·</span>
                <a
                  href={shop.secondaryTel}
                  className="underline underline-offset-4"
                  onClick={() => track('call_click', 'visit-secondary')}
                >
                  {shop.secondaryPhone}
                </a>
              </div>
            </div>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 text-sm text-maroon"
              onClick={() => track('whatsapp_click', 'visit')}
            >
              <MessageCircle size={20} />
              WhatsApp {shop.phone}
            </a>
            <a
              href={`mailto:${shop.email}`}
              className="flex items-center gap-4 text-sm text-maroon"
            >
              <Mail size={20} />
              {shop.email}
            </a>
          </div>
          <a
            href={shop.businessProfile || directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-maroon mt-8"
            onClick={() => track('directions_click', 'visit')}
          >
            Get directions
            <ArrowUpRight size={16} />
          </a>
          {shop.businessProfile && (
            <a
              href={shop.businessProfile}
              target="_blank"
              rel="noreferrer"
              className="mt-5 block text-sm text-maroon underline underline-offset-4"
            >
              Read our reviews on Google
            </a>
          )}
        </div>
        <div className="brand-map relative flex min-h-96 flex-col items-center justify-center border border-gold/40 bg-soft px-7 py-12 text-center lg:min-h-[500px]">
          {loaded ? (
            <>
              <iframe
                title="Address map for Ganesh Jewellers in Dharavi"
                src={mapUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
              <div className="absolute inset-x-3 bottom-3 bg-cream p-3 text-xs text-deep">
                Address-based map · Use directions to plan your visit.
              </div>
            </>
          ) : (
            <>
              <TempleMotif className="h-28 w-24 text-maroon/40" />
              <p className="mt-5 font-serif text-3xl">
                Find us on 90 Feet Road
              </p>
              <p className="mt-3 max-w-xs text-sm text-deep/75">
                Opposite Kamaraj School, Dharavi. Load the address map when you
                need it.
              </p>
              <button
                type="button"
                className="btn btn-outline mt-7"
                onClick={() => setLoaded(true)}
              >
                <Navigation size={16} />
                Load Google map
              </button>
              <p className="mt-4 max-w-xs text-[11px] text-deep/65">
                Loading the map connects to Google Maps. Our exact Business
                Profile link is awaiting confirmation.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
