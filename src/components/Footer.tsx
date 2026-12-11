import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { Brand } from './Brand'
import { navLinks, shop, whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'
import { siteImages } from '@/content/images'

export function Footer() {
  return (
    <footer className="site-footer border-t border-gold/40 bg-deep pb-9 pt-16 text-cream">
      <div className="page-width">
        <div className="grid gap-12 md:grid-cols-[1.15fr_1fr_.6fr] lg:gap-20">
          <div>
            <Brand footer />
            <p className="mt-7 max-w-sm font-serif text-2xl leading-relaxed">
              The trusted South Indian family jeweller, Dharavi, since 1953.
            </p>
            {shop.approvedTamil && (
              <p lang="ta" className="mt-4 text-sm">
                {shop.approvedTamil.slogan}
              </p>
            )}
            <div className="mt-6 flex items-start gap-3 border-t border-gold/30 pt-5">
              <ShieldCheck
                size={20}
                strokeWidth={1.2}
                className="mt-1 shrink-0 text-cream"
              />
              <p className="max-w-xs text-xs leading-6 text-cream/85">
                Every gold piece is 916, BIS hallmarked with HUID.
              </p>
            </div>
          </div>
          <div>
            <h2 className="font-serif text-2xl">Visit the showroom</h2>
            <address className="mt-5 max-w-sm text-sm not-italic leading-7 text-cream/85">
              {shop.address}
              <br />
              {shop.landmark}
            </address>
            <p className="footer-hours mt-5 text-xs leading-6 text-cream/85">
              Open {shop.hours} · Closed on Mondays
            </p>
            <div className="footer-contacts mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm">
              <a
                href={shop.tel}
                className="inline-flex items-center gap-2 text-cream"
                onClick={() => track('call_click', 'footer')}
              >
                <Phone size={14} />
                {shop.phone}
              </a>
              <a
                href={shop.secondaryTel}
                className="inline-flex items-center gap-2 text-cream"
                onClick={() => track('call_click', 'footer-secondary')}
              >
                <Phone size={14} />
                {shop.secondaryPhone}
              </a>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-cream"
                onClick={() => track('whatsapp_click', 'footer')}
              >
                <MessageCircle size={15} />
                WhatsApp
              </a>
              <a
                href={`mailto:${shop.email}`}
                className="inline-flex items-center gap-2 text-cream"
              >
                <Mail size={14} />
                {shop.email}
              </a>
            </div>
          </div>
          <div>
            <h2 className="font-serif text-2xl">Explore</h2>
            <nav
              aria-label="Footer navigation"
              className="mt-5 grid justify-items-start gap-3 text-sm text-cream/85"
            >
              {navLinks.map((link) => (
                <Link key={link.id} to="/" hash={link.id}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <a
              href={shop.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 text-sm text-cream"
            >
              Instagram @gbvjewels
              <ArrowUpRight size={14} />
            </a>
            {shop.facebook && (
              <a
                href={shop.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block text-sm text-cream"
              >
                Facebook ↗
              </a>
            )}
            {shop.businessProfile && (
              <a
                href={shop.businessProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block text-sm text-cream"
              >
                Google Business Profile ↗
              </a>
            )}
          </div>
        </div>
        <div className="footer-skyline" aria-hidden="true">
          {['side', 'centre', 'side'].map((position, index) => (
            <img
              key={index}
              className={`footer-temple is-${position}`}
              src={siteImages.footerTemple}
              width={760}
              height={350}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-t border-gold/25 pt-7 text-xs leading-6 text-cream/70">
          <p>
            © 2026 Ganesh Jewellers.
            <br />
            Ganesh Jewellers and GBV are trademarks of Ganesh Jewellers.
          </p>
        </div>
      </div>
    </footer>
  )
}
