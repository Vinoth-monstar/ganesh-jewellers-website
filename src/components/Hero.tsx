import { Link } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUpRight,
  BadgeCheck,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { shop, whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'
import { TempleMotif } from './Brand'

export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <TempleMotif className="hero-temple hero-temple-left" />
        <TempleMotif className="hero-temple hero-temple-right" />
        <div className="page-width hero-content">
          <img
            src="/brand/emblem-gold.svg"
            alt=""
            aria-hidden="true"
            width={220}
            height={131}
            className="hero-emblem"
          />
          <p className="hero-eyebrow">
            Dharavi, Mumbai <span aria-hidden="true">✦</span> Since 1953
          </p>
          <div className="hero-tamil-space">
            {shop.approvedTamil && <p lang="ta">{shop.approvedTamil.name}</p>}
          </div>
          <h1 id="hero-title" className="hero-title">
            The trusted South Indian
            <br className="hidden sm:block" />{' '}
            <em className="font-normal">family jeweller.</em>
          </h1>
          <div className="hero-tamil-space">
            {shop.approvedTamil && <p lang="ta">{shop.approvedTamil.slogan}</p>}
          </div>
          <p className="hero-copy">
            Gold made in Dharavi since 1953. Every piece 916, BIS hallmarked
            with HUID.
          </p>
          <div className="hero-buttons">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              className="btn btn-cream"
              onClick={() => track('whatsapp_click', 'hero')}
            >
              <MessageCircle size={16} />
              WhatsApp us
              <ArrowUpRight size={14} />
            </a>
            <Link to="/" hash="visit" className="btn btn-light-outline">
              Visit the showroom
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <Link to="/" hash="our-story" className="hero-story-link">
            A story worth knowing
            <ArrowDown size={15} />
          </Link>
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
                <p className="text-[10px] text-deep/70 sm:text-xs">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
