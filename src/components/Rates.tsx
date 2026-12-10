import { useEffect, useRef, useState } from 'react'
import { SectionLabel } from './Brand'
import { formatRate, istTime } from '@/lib/inputs'
import { track } from '@/lib/tracking'
import { getRates } from '@/server/rates'
import {
  isIndiaRateUpdateWindowOpen,
  RATE_CHECK_MS,
  rateIsStale,
  shopDay,
  validRates,
  type PublicRates,
} from '@/lib/rate-policy'

export function Rates({ rates }: { rates: PublicRates | null }) {
  const [snapshot, setSnapshot] = useState(rates)
  // The server's snapshot supplies the first render, avoiding a clock mismatch during hydration.
  const [now, setNow] = useState<number | null>(null)
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    if (validRates(rates)) setSnapshot(rates)
  }, [rates])
  useEffect(() => {
    let active = true
    let pending = false
    const updateClock = () => setNow(Date.now())
    const refresh = async () => {
      updateClock()
      if (document.visibilityState !== 'visible' || pending) return
      pending = true
      try {
        const next = await getRates()
        if (active)
          setSnapshot((previous) =>
            validRates(next)
              ? next
              : previous
                ? { ...previous, stale: true }
                : null,
          )
      } catch {
        if (active)
          setSnapshot((previous) =>
            previous ? { ...previous, stale: true } : null,
          )
      } finally {
        pending = false
      }
    }
    updateClock()
    const timer = window.setInterval(refresh, RATE_CHECK_MS)
    const clock = window.setInterval(updateClock, 60_000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.clearInterval(timer)
      window.clearInterval(clock)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  useEffect(() => {
    if (!section.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          track('rates_section_view', 'daily-rates')
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  const current = validRates(snapshot) ? snapshot : null
  const stale =
    !!current &&
    (current.stale ||
      (now !== null &&
        (current.source === 'market'
          ? rateIsStale(current, now)
          : shopDay(Date.parse(current.updatedAt)) !== shopDay(now))))
  const updateWindowOpen =
    now === null
      ? (current?.updateWindowOpen ?? false)
      : isIndiaRateUpdateWindowOpen(now)
  const currentQuote =
    !!current && !stale && (current.source === 'shop' || updateWindowOpen)
  const source =
    current?.source === 'shop'
      ? stale
        ? "Ganesh Jewellers' saved shop rate"
        : "Ganesh Jewellers' rate for today"
      : 'GoldAPI international spot prices'
  return (
    <section
      ref={section}
      id="rates"
      className="section-space rates-section"
      aria-labelledby="rates-title"
    >
      <div className="page-width">
        <div className="rates-intro">
          <SectionLabel>Today's rate</SectionLabel>
          <h2 id="rates-title" className="section-title mt-5">
            Today's gold and silver rate <em>in Mumbai</em>
          </h2>
          <p className="body-copy mt-5">
            {current?.source === 'shop'
              ? "The shop's day rates, in Indian rupees per gram."
              : 'Indicative international metal values in Indian rupees per gram. Showroom prices may differ.'}
          </p>
        </div>
        <div className="rates-board">
          <div className="rates-board-top">
            <p className="rates-status">
              <span
                className={`rates-dot ${currentQuote ? 'is-current' : ''}`}
                aria-hidden="true"
              />
              {current?.source === 'shop'
                ? 'Shop rate'
                : 'Indicative market rates'}{' '}
              · INR
            </p>
            {current && (
              <p className="rates-updated">
                Last updated{' '}
                <time dateTime={current.updatedAt}>
                  {istTime(current.updatedAt)} IST
                </time>
              </p>
            )}
          </div>
          {current ? (
            <>
              <div className="rates-values">
                <div className="rate-primary">
                  <p className="rate-label">
                    Gold 22K (916) <span>per gram</span>
                  </p>
                  <p className="rate-figure">{formatRate(current.gold22)}</p>
                  <p className="rate-pavan">
                    {formatRate(current.gold22 * 8)}{' '}
                    <span>per pavan (8 g)</span>
                  </p>
                  {current.source === 'market' && current.change22 !== null && (
                    <p className="rate-change">
                      {current.change22 > 0
                        ? '↑'
                        : current.change22 < 0
                          ? '↓'
                          : '—'}{' '}
                      {formatRate(Math.abs(current.change22))} since previous
                      close
                    </p>
                  )}
                </div>
                <div className="rate-secondary">
                  <p className="rate-label">
                    Gold 24K <span>per gram</span>
                  </p>
                  <p className="rate-figure">{formatRate(current.gold24)}</p>
                </div>
                <div className="rate-secondary">
                  <p className="rate-label">
                    Silver <span>per gram</span>
                  </p>
                  <p className="rate-figure">{formatRate(current.silver)}</p>
                </div>
              </div>
              <p className="rates-source">
                {source}
                {current.source === 'market' && !updateWindowOpen
                  ? ' · Updates paused outside India update hours.'
                  : ''}
                {stale ? ' · Showing the last available values.' : ''}
              </p>
            </>
          ) : (
            <div className="rates-unavailable">
              <h3>Rates are currently unavailable</h3>
              <p>Call or WhatsApp us for the latest gold and silver rates.</p>
            </div>
          )}
          <p className="rates-disclaimer">
            Indicative rate. Please confirm the final rate at the showroom.
          </p>
        </div>
      </div>
    </section>
  )
}
