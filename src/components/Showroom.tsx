import { ArrowUpRight } from 'lucide-react'
import { PhotoPlaceholder } from './Heritage'
import { SectionLabel } from './Brand'
import { directionsUrl } from '@/content/site'
import { track } from '@/lib/tracking'
const spaces = ['Wedding collection', 'Daily wear', 'South Indian silver', 'Our counter', 'Gents and kids', 'Shopfront on 90 Feet Road']
export function Showroom() {
  return <section id="showroom" className="section-space bg-soft/50"><div className="page-width"><div className="grid gap-8 lg:grid-cols-2 lg:gap-20"><div><SectionLabel>Our showroom</SectionLabel><h2 className="section-title mt-5 max-w-lg">Our new showroom<br/>on <em>90 Feet Road</em></h2></div><div className="lg:pt-6"><p className="body-copy">We've renovated the showroom so you can sit down, take your time and see more designs in one place. Wedding sets, daily-wear gold, gents' and kids' jewellery and silver are all on display, and much of it is ready stock you can take home the same day. Come with your family. Nobody will rush you.</p><a href={directionsUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-3 border-b border-maroon/40 pb-1 text-sm text-maroon" onClick={() => track('directions_click', 'showroom')}>Get directions<ArrowUpRight size={16}/></a></div></div><div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">{spaces.map((title, i) => <figure key={title}><PhotoPlaceholder title={title} note="Showroom photograph to come" className={`aspect-[4/3] ${i === 0 ? 'bg-cream' : ''}`}/><figcaption className="mt-2 flex items-center gap-3 text-[11px]"><span className="text-maroon/60">0{i+1}</span>{title}</figcaption></figure>)}</div></div></section>
}
