import { useEffect, useRef } from 'react'
import { Diamond, ShieldCheck } from 'lucide-react'
import { SectionLabel } from './Brand'
import { formatRate, istTime } from '@/lib/inputs'
import { track } from '@/lib/tracking'
type RatesData = {
  gold22: number
  gold24: number
  silver: number
  updatedAt: string
} | null
export function Rates({ rates }: { rates: RatesData }) {
  const validRates =
    rates &&
    [rates.gold22, rates.gold24, rates.silver].every(
      (rate) => Number.isFinite(rate) && rate > 0,
    ) &&
    Number.isFinite(Date.parse(rates.updatedAt))
      ? rates
      : null
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!section.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          track('rates_section_view', 'daily-rates')
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  return (
    <section
      ref={section}
      id="rates"
      className="section-space border-y border-gold/25 bg-soft/50"
    >
      <div className="page-width">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center">
            <SectionLabel>Today's rate</SectionLabel>
          </div>
          <h2 className="section-title mt-5">
            Today's gold and silver rate
            <br />
            <em>in Mumbai</em>
          </h2>
          <p className="body-copy mt-5">
            The shop's day rates, in Indian rupees per gram.
          </p>
        </div>
        {validRates ? (
          <>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Gold 22K (916)', value: validRates.gold22 },
                { label: 'Gold 24K', value: validRates.gold24 },
                { label: 'Silver', value: validRates.silver },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="border border-gold/35 bg-cream px-6 py-9 text-center"
                >
                  <Diamond
                    size={23}
                    strokeWidth={1}
                    className="mx-auto text-maroon"
                  />
                  <h3 className="mt-4 text-sm">{label}</h3>
                  <p className="mt-3 font-serif text-4xl">
                    {formatRate(value)}
                  </p>
                  <p className="mt-2 text-xs text-deep/70">per gram</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm">
              Last updated {istTime(validRates.updatedAt)} IST.
            </p>
          </>
        ) : (
          <div className="mx-auto mt-9 max-w-2xl border border-gold/35 bg-cream px-6 py-10 text-center">
            <ShieldCheck
              className="mx-auto mb-4 text-maroon"
              size={26}
              strokeWidth={1.2}
            />
            <p>
              Today's rate is updating. Call or WhatsApp us for the latest rate.
            </p>
          </div>
        )}
        <p className="mt-4 text-center text-xs text-deep/75">
          Indicative rate. Please confirm the final rate at the showroom.
        </p>
      </div>
    </section>
  )
}
