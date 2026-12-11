import { Plus } from 'lucide-react'
import { pageSeo } from '@/lib/monstarx/seo'
import { SectionLabel } from './Brand'

// Render the same owner-managed answers that appear in FAQ JSON-LD and llms.txt.
// Native details keeps every answer server-rendered and keyboard accessible.
export function Faq() {
  const questions = pageSeo('/').faq
  if (!questions.length) return null

  return (
    <section id="questions" className="section-space border-y border-gold/25 bg-soft/40" aria-labelledby="faq-title">
      <div className="page-width grid items-start gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <SectionLabel>Good to know</SectionLabel>
          <h2 id="faq-title" className="section-title mt-5">Before your visit</h2>
          <p className="body-copy mt-4 max-w-sm">
            A few answers about our showroom, jewellery and services.
          </p>
        </div>
        <div className="divide-y divide-gold/30 border-y border-gold/30">
          {questions.map(({ q, a }) => (
            <details key={q} className="group py-1">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 text-left font-semibold text-maroon outline-offset-4 focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
                <span>{q}</span>
                <Plus aria-hidden="true" size={18} className="shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" />
              </summary>
              <p className="pb-6 pr-8 text-base leading-7 text-deep/85">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
