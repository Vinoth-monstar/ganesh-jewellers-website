import {
  ArrowUpRight,
  Coins,
  MessageCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { SectionLabel } from './Brand'
import { JewelleryIcon } from './JewelleryIcon'
import { LotusCoins, SareeBorder } from './DecorativePatterns'
import {
  designMessage,
  golden9Message,
  offers,
  services,
  whatsappUrl,
} from '@/content/site'
import { track } from '@/lib/tracking'
const serviceIcons = [RefreshCw, Coins, Sparkles]
export function Offerings() {
  return (
    <section id="offerings" className="section-space bg-soft/45">
      <div className="page-width">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="flex justify-center">
            <SectionLabel>What we offer</SectionLabel>
          </div>
          <h2 className="section-title mt-5">
            Everything a South Indian family needs, <em>under one roof.</em>
          </h2>
          <p className="mt-5 text-sm text-deep/75">
            For the everyday, the once-in-a-lifetime, and everything in between.
          </p>
        </div>
        <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer, i) => (
            <article key={offer.title} className="offering-card">
              <div className="flex items-start justify-between gap-4">
                <JewelleryIcon name={offer.icon} />
                <span className="text-xs tracking-widest text-maroon/65">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-7 font-serif text-[28px] leading-tight">
                {offer.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-deep/75">
                {offer.text}
              </p>
            </article>
          ))}
        </div>
        <div className="mt-14 grid gap-7 border-y border-gold/35 py-9 md:grid-cols-3">
          {services.map((s, i) => {
            const Icon = serviceIcons[i] ?? Sparkles
            return (
              <article key={s.title} className="min-w-0">
                <Icon size={24} strokeWidth={1.6} className="mb-4 text-gold" />
                <h3 className="font-serif text-2xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-7 text-deep/75">{s.text}</p>
              </article>
            )
          })}
        </div>
        <aside className="golden9-band" aria-labelledby="golden9-title">
          <SareeBorder />
          <SareeBorder bottom />
          <div>
            <p className="golden9-pill">Coming New Year 2027</p>
            <h3
              id="golden9-title"
              className="mt-5 font-serif text-3xl sm:text-4xl"
            >
              Golden 9 gold savings plan
            </h3>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-cream/85">
              Pay in advance over 9 months and get up to 80% off making charges
              on your jewellery. We're finalising the details now. Send us a
              message and we'll tell you as soon as it opens.
            </p>
            <p className="mt-4 text-xs text-cream/70">
              Plan details are being finalised and may change.
            </p>
          </div>
          <div className="golden9-action">
            <LotusCoins />
            <a
              href={whatsappUrl(golden9Message)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-cream shrink-0"
              onClick={() => track('whatsapp_click', 'golden9')}
            >
              <MessageCircle size={16} />
              Tell me when it opens
              <ArrowUpRight size={15} />
            </a>
          </div>
        </aside>
        <p className="mx-auto mt-8 max-w-4xl text-center text-xs leading-7 text-deep/70">
          Necklaces · Bangles · Earrings · Pendants · Rings · Thali and wedding
          sets · Gents' rings and bracelets · Kids' jewellery · Silver · Gold
          coins
        </p>
        <div className="mt-7 text-center">
          <a
            className="btn btn-maroon"
            href={whatsappUrl(designMessage)}
            target="_blank"
            rel="noreferrer"
            onClick={() => track('whatsapp_click', 'offerings')}
          >
            <MessageCircle size={16} />
            Ask about a design on WhatsApp
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </section>
  )
}
