import { Link } from '@tanstack/react-router'
import { BadgeCheck, MessageCircle, ShieldCheck, Users } from 'lucide-react'
import { shop, whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'

export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="page-width hero-layout">
          <div className="hero-content">
            <p className="hero-eyebrow">
              Dharavi, Mumbai <span aria-hidden="true">·</span> Since 1953
            </p>
            {shop.approvedTamil && <p lang="ta">{shop.approvedTamil.name}</p>}
            <h1 id="hero-title" className="hero-title">
              Your trusted South Indian<em>{'\u00a0'}family jeweller</em>
            </h1>
            {shop.approvedTamil && <p lang="ta">{shop.approvedTamil.slogan}</p>}
            <span className="hero-rule" aria-hidden="true" />
            <p className="hero-copy">
              916 gold, BIS hallmarked with HUID.
              <span className="hero-copy-desktop">
                {' '}
                Made for your family’s weddings.
              </span>
            </p>
            <div className="hero-buttons">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn btn-cream"
                onClick={() => track('whatsapp_click', 'hero')}
              >
                WhatsApp us
              </a>
              <Link to="/" hash="visit" className="btn btn-light-outline">
                Visit the showroom
              </Link>
            </div>
          </div>
        </div>
        <div className="hero-art">
          <img
            src="/images/temple-jewellery-hero-1600.webp"
            srcSet="/images/temple-jewellery-hero-960.webp 960w, /images/temple-jewellery-hero-1600.webp 1600w"
            sizes="(max-width: 900px) 180vw, 100vw"
            width={1600}
            height={900}
            alt="Gold temple jewellery on maroon velvet, with a golden South Indian temple in the background"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>
      <div className="trust-strip">
        <div className="page-width grid grid-cols-2 gap-y-5 py-6 md:grid-cols-4">
          {[
            {
              icon: BadgeCheck,
              title: '916 BIS hallmarked',
              sub: 'With HUID on every gold piece',
            },
            {
              icon: Users,
              title: 'Three generations',
              sub: 'One family, since 1953',
            },
            {
              icon: ShieldCheck,
              title: '1 lakh+ customers',
              sub: 'Trust passed from family to family',
            },
            {
              icon: MessageCircle,
              title: 'Made personal',
              sub: 'Genuine making charges',
            },
          ].map(({ icon: Icon, title, sub }, i) => (
            <div
              key={title}
              className={`flex items-center gap-3 px-2 md:justify-center ${i > 0 ? 'md:border-l md:border-gold/30' : ''}`}
            >
              <Icon
                size={25}
                strokeWidth={1.2}
                className="hidden shrink-0 text-maroon sm:block"
              />
              <div>
                <p className="text-xs font-medium sm:text-sm">{title}</p>
                <p className="text-xs text-deep/70 sm:text-xs">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
