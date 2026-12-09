import { ArrowUpRight } from 'lucide-react'
import { SectionLabel } from './Brand'
import { JewelleryIcon } from './JewelleryIcon'
import { directionsUrl } from '@/content/site'
import { track } from '@/lib/tracking'
const spaces = [
  { name: 'Wedding and thali sets', icon: 'thali' },
  { name: 'Antique and temple jewellery', icon: 'temple' },
  { name: 'Daily-wear gold', icon: 'bangle' },
  { name: "Gents' rings and bracelets", icon: 'ring' },
  { name: "Kids' jewellery", icon: 'kids' },
  { name: 'South Indian silver', icon: 'anklet' },
  { name: 'Gold coins', icon: 'coins' },
] as const
export function Showroom({ showReopening }: { showReopening: boolean }) {
  return (
    <section id="showroom" className="section-space bg-soft/50">
      <div className="page-width">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionLabel>Our showroom</SectionLabel>
            <h2 className="section-title mt-5 max-w-lg">
              Our new showroom
              <br />
              on <em>90 Feet Road</em>
            </h2>
            {showReopening && (
              <p className="reopening-pill">
                Reopening on 10 December after renovation
              </p>
            )}
          </div>
          <div className="lg:pt-6">
            <p className="body-copy">
              We've renovated the showroom so you can sit down, take your time
              and see more designs in one place. Wedding sets, daily-wear gold,
              gents' and kids' jewellery and silver are all on display, and much
              of it is ready stock you can take home the same day. Come with
              your family. Nobody will rush you.
            </p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-3 border-b border-maroon/40 pb-1 text-sm text-maroon"
              onClick={() => track('directions_click', 'showroom')}
            >
              Get directions
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <h3 className="mt-12 font-serif text-2xl">Inside you'll find</h3>
        <div className="showroom-grid">
          {spaces.map((space) => (
            <div key={space.name} className="showroom-tile">
              <JewelleryIcon name={space.icon} />
              <p className="mt-5 text-sm leading-6">{space.name}</p>
            </div>
          ))}
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="showroom-tile showroom-directions"
            onClick={() => track('directions_click', 'showroom-tile')}
          >
            <ArrowUpRight size={32} strokeWidth={1.6} />
            <p className="mt-4 font-serif text-xl leading-tight">
              Opposite Kamaraj School, 90 Feet Road
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-xs underline underline-offset-4">
              Get directions
              <ArrowUpRight size={14} />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
