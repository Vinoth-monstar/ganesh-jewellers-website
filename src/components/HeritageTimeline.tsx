import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { milestones } from '@/content/site'
import { heritageImageUrl } from '@/content/images'
import { SectionLabel } from './Brand'

export function HeritageTimeline() {
  const section = useRef<HTMLElement>(null)
  const [enhanced, setEnhanced] = useState(false)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [seen, setSeen] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    const root = section.current
    if (!root || !('IntersectionObserver' in window)) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer: IntersectionObserver | undefined
    const setup = () => {
      observer?.disconnect()
      if (preference.matches) {
        setEnhanced(false)
        setVisible(false)
        return
      }
      observer = new IntersectionObserver(
        (entries) => {
          const arrived: string[] = []
          for (const entry of entries) {
            if (entry.target === root) {
              setVisible(entry.isIntersecting && !document.hidden)
            } else if (entry.isIntersecting) {
              const id = (entry.target as HTMLElement).dataset.milestone
              if (id) arrived.push(id)
              observer?.unobserve(entry.target)
            }
          }
          if (arrived.length)
            setSeen((previous) => new Set([...previous, ...arrived]))
        },
        { threshold: 0.12 },
      )
      observer.observe(root)
      root
        .querySelectorAll('[data-milestone]')
        .forEach((card) => observer?.observe(card))
      setEnhanced(true)
    }
    const syncVisibility = () => {
      const bounds = root.getBoundingClientRect()
      setVisible(
        !document.hidden &&
          bounds.bottom > 0 &&
          bounds.top < window.innerHeight,
      )
    }
    setup()
    preference.addEventListener('change', setup)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      observer?.disconnect()
      preference.removeEventListener('change', setup)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  return (
    <section
      ref={section}
      id="our-journey"
      className={`heritage-journey ${enhanced ? 'is-enhanced' : ''}`}
      data-motion={enhanced && visible && !paused ? 'running' : 'paused'}
      aria-labelledby="timeline-title"
    >
      <div className="page-width">
        <div className="journey-heading">
          <div>
            <SectionLabel>Since 1953</SectionLabel>
            <h2 id="timeline-title" className="mt-5 font-serif">
              Journey from a Temple to a Jewellery Showroom
            </h2>
            <p className="journey-intro">
              Seventy-three years, three generations, one family name.
            </p>
          </div>
          {enhanced && (
            <button
              type="button"
              className="journey-motion-toggle"
              aria-pressed={paused}
              aria-label="Pause decorative animation"
              onClick={() => setPaused((previous) => !previous)}
            >
              {paused ? (
                <Play size={16} aria-hidden="true" />
              ) : (
                <Pause size={16} aria-hidden="true" />
              )}
              {paused ? 'Play animation' : 'Pause animation'}
            </button>
          )}
        </div>
        <div className="journey-body">
          <div className="journey-track" aria-hidden="true">
            <span
              className="journey-track-fill"
              style={{ width: `${(seen.size / milestones.length) * 100}%` }}
            />
            <span className="journey-traveller" />
            {milestones.map((milestone) => (
              <span
                key={milestone.id}
                className={`journey-stop ${seen.has(milestone.id) ? 'is-reached' : ''}`}
              />
            ))}
          </div>
          <ol className="journey-list">
            {milestones.map((milestone, index) => {
              const brand =
                milestone.id === 'name' || milestone.id === 'trademark'
              const src =
                milestone.id === 'trademark'
                  ? '/brand/gbv-jewels-icon-gold-tm.svg'
                  : heritageImageUrl(milestone.id)
              return (
                <li
                  key={milestone.id}
                  data-milestone={milestone.id}
                  className={`journey-stage ${seen.has(milestone.id) ? 'is-revealed' : ''}`}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <div
                    className={`journey-illustration ${brand ? 'is-brand' : ''}`}
                    aria-hidden="true"
                  >
                    {milestone.id === 'name' ? (
                      <span className="journey-name-sign">
                        Ganesh
                        <br />
                        Jewellers
                      </span>
                    ) : (
                      <img
                        className="journey-art-image"
                        src={src}
                        alt=""
                        width={768}
                        height={512}
                        loading="lazy"
                        decoding="async"
                        style={{ animationDelay: `-${index * 1.1}s` }}
                      />
                    )}
                  </div>
                  <div className="journey-copy">
                    <p className="journey-marker">{milestone.marker}</p>
                    <h3>{milestone.title}</h3>
                    <p className="journey-description">{milestone.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="journey-note">Illustrations inspired by our story.</p>
      </div>
    </section>
  )
}
