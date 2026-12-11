import { useRef, useState } from 'react'
import { UsersRound, X } from 'lucide-react'
import { siteImages } from '@/content/images'
import {
  familyMembers,
  familyMessage,
  familyPhoto,
  storyParagraphs,
} from '@/content/site'
import { SectionLabel, JewelleryMotif } from './Brand'
import { HeritageTimeline } from './HeritageTimeline'
import { FamilyArch, Kolam } from './DecorativePatterns'

// Retained for use once the family supplies and enables its approved group photograph.
function FamilyHotspots() {
  const [selected, setSelected] = useState<string | null>(null)
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({})
  const person = familyMembers.find((p) => p.id === selected)
  return (
    <>
      <div className="relative mt-10">
        <img src={familyPhoto.src} alt={familyPhoto.alt} className="w-full" />
        {familyMembers.map((p, i) => (
          <button
            ref={(el) => {
              buttons.current[p.id] = el
            }}
            key={p.id}
            className="hotspot"
            style={{ left: `calc(${p.x}% - 23px)`, top: `${p.y}%` }}
            aria-label={`Meet ${p.name}`}
            aria-expanded={selected === p.id}
            aria-controls="family-person-panel"
            onClick={() => setSelected(selected === p.id ? null : p.id)}
          >
            {i + 1}
            <span className="hotspot-name">{p.name}</span>
          </button>
        ))}
      </div>
      {person && (
        <div
          id="family-person-panel"
          className="family-panel mt-5 flex items-start justify-between gap-5 border border-gold/35 bg-soft p-6"
          role="region"
          aria-label={`About ${person.name}`}
        >
          <div>
            <h3 className="font-serif text-3xl">{person.name}</h3>
            <p className="mt-2 text-sm">{person.role}</p>
            <p className="mt-3 text-sm">{person.quote}</p>
          </div>
          <button
            className="flex items-center gap-2 bg-transparent text-sm text-maroon underline"
            onClick={() => {
              const previous = selected
              setSelected(null)
              if (previous) buttons.current[previous]?.focus()
            }}
          >
            Close
            <X size={15} />
          </button>
        </div>
      )}
    </>
  )
}
export function Heritage() {
  return (
    <>
      <section id="our-story" className="section-space relative">
        <JewelleryMotif className="pointer-events-none absolute bottom-5 right-4 h-72 w-56 text-gold/10" />
        <div className="page-width grid items-center gap-12 md:grid-cols-[.85fr_1.15fr] lg:gap-24">
          <div className="relative founder-wrap">
            <div className="founder-card">
              <img
                src="/brand/ganesh-jewellers-emblem-gold-tm.svg"
                alt=""
                width={220}
                height={131}
                aria-hidden="true"
              />
              <p className="eyebrow mt-10 justify-center">Founder</p>
              <p className="founder-name mt-4 font-serif text-[32px] leading-tight">
                A. Balasubramanian
                <br />
                Achary
              </p>
              <p className="mt-5 text-sm text-cream/80">Dharavi, 1953</p>
            </div>
            <div className="absolute -bottom-5 -right-3 border border-gold/50 bg-cream p-5 text-center sm:-right-6">
              <span className="block font-serif text-4xl">1953</span>
              <span className="text-xs tracking-[.15em] uppercase">
                The beginning of our story
              </span>
            </div>
          </div>
          <div>
            <SectionLabel>Our story</SectionLabel>
            <h2 className="section-title mt-5 max-w-lg">
              Three generations of gold,
              <br />
              <em>one family.</em>
            </h2>
            <div className="body-copy mt-7 space-y-4">
              {storyParagraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <aside
              className="customer-trust"
              aria-label="Generations of customer trust"
            >
              <div className="customer-trust-copy">
                <p className="customer-trust-since">
                  <UsersRound size={16} strokeWidth={1.5} aria-hidden="true" />
                  Since 1953
                </p>
                <p className="customer-trust-number">1 lakh+</p>
                <p className="customer-trust-label">customers</p>
              </div>
              <div className="customer-trust-art">
                <img
                  src={siteImages.customerGenerations}
                  alt="Illustration of a South Indian family across three generations"
                  width={768}
                  height={512}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <p className="customer-trust-caption">
                A trust passed down through generations.
              </p>
            </aside>
          </div>
        </div>
      </section>
      <HeritageTimeline />
      <section className="section-space" aria-labelledby="family-title">
        <div className="page-width">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">
              <span className="h-px w-8 bg-gold" />
              Generations of trust
              <span className="h-px w-8 bg-gold" />
            </p>
            <h2 id="family-title" className="section-title mt-5">
              The family behind the counter
            </h2>
            <p className="body-copy mt-5">
              Ganesh Jewellers is still run by the family. Senthilvel Achary
              leads it, with his three sons beside him.
            </p>
          </div>
          <div className="family-grid">
            {familyMembers.map((p) => (
              <article key={p.id} className="family-card">
                <span className="family-initial" aria-hidden="true">
                  {p.initial}
                </span>
                <h3 className="mt-5 font-serif text-2xl leading-tight">
                  {p.name}
                </h3>
                <p className="mt-3 text-xs font-semibold text-maroon">
                  {p.role}
                </p>
                <p className="mt-3 text-xs leading-6 text-deep/75">{p.quote}</p>
              </article>
            ))}
          </div>
          {familyPhoto.enabled && familyPhoto.src && <FamilyHotspots />}
          <div className="family-message">
            <FamilyArch />
            <Kolam />
            <img
              src="/brand/gbv-jewels-icon-gold-tm.svg"
              alt="GBV Jewels logo"
              width={110}
              height={116}
            />
            <div className="family-message-copy">
              <p className="eyebrow mb-6">A word from the family</p>
              <blockquote className="space-y-4 font-serif text-2xl leading-relaxed">
                {familyMessage.map((p, i) => (
                  <p key={p}>
                    {i === 0 ? '“' : ''}
                    {p}
                    {i === familyMessage.length - 1 ? '”' : ''}
                  </p>
                ))}
              </blockquote>
              <p className="family-signoff">The Achary family</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
