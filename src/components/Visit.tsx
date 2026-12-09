import {
  ArrowUpRight,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { SectionLabel } from './Brand'
import { directionsUrl, shop, whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'
export function Visit() {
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
            href={directionsUrl}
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
        <div className="brand-map">
          <iframe
            title="Ganesh Jewellers on Google Maps"
            src={shop.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}
