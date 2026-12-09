import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, MessageCircle, Pause, Play, ShieldCheck, Users } from 'lucide-react'
import { pictures, shop, whatsappUrl } from '@/content/site'
import { track } from '@/lib/tracking'

const slides = [
  { image: pictures.temple, alt: 'Antique South Indian temple necklace on maroon velvet', line: 'Gold made in Dharavi since 1953. Every piece 916, BIS hallmarked with HUID.' },
  { image: pictures.wedding, alt: 'Traditional wedding thali and gold bangles on silk', line: 'Your wedding jewellery, made by a family that has done this for three generations.' },
  { image: pictures.bridal, alt: 'South Indian bridal gold necklace, jhumkas and bangles', line: 'Custom designs made in-house, and ready stock you can take home today.' },
]
export function Hero() {
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [reduced, setReduced] = useState(true)
  const startX = useRef<number | null>(null)
  useEffect(() => { const media = window.matchMedia('(prefers-reduced-motion: reduce)'); const update = () => setReduced(media.matches); update(); media.addEventListener('change', update); return () => media.removeEventListener('change', update) }, [])
  useEffect(() => { if (paused || hover || focus || reduced) return; const id = window.setInterval(() => setSlide(i => (i + 1) % slides.length), 5600); return () => window.clearInterval(id) }, [paused, hover, focus, reduced])
  function move(delta: number) { setPaused(true); setSlide(i => (i + delta + slides.length) % slides.length) }
  return <>
    <section className="hero" aria-label="Our jewellery" aria-roledescription="carousel" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocusCapture={() => setFocus(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false) }} onKeyDown={e => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }} onTouchStart={e => { setPaused(true); startX.current = e.touches[0]?.clientX ?? null }} onTouchEnd={e => { const end = e.changedTouches[0]?.clientX; if (startX.current !== null && end !== undefined && Math.abs(end - startX.current) > 45) move(end < startX.current ? 1 : -1); startX.current = null }}>
      {slides.map((s, i) => <img key={s.image} className="hero-image" style={{ opacity: i === slide ? 1 : 0 }} src={s.image} width="1536" height="864" alt={s.alt} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'low'} aria-hidden={i !== slide} />)}
      <div className="hero-shade" />
      <div className="page-width hero-content">
        <div className="mb-7 flex items-center gap-3 text-[10px] tracking-[.25em] uppercase"><span className="h-px w-9 bg-gold" />Dharavi, Mumbai <span className="text-gold" aria-hidden="true">✦</span> Since 1953</div>
        {shop.approvedTamil && <p lang="ta" className="mb-3 font-serif text-xl">{shop.approvedTamil.name}</p>}
        <h1 className="hero-title">The trusted<br />South Indian<br /><em className="font-normal">family jeweller.</em></h1>
        {shop.approvedTamil && <p lang="ta" className="mt-4">{shop.approvedTamil.slogan}</p>}
        <p className="hero-copy mt-6 min-h-13 max-w-[390px] text-[15px] leading-7 text-cream/85">{slides[slide]?.line}</p>
        <div className="hero-buttons mt-8 flex flex-wrap gap-3"><a href={whatsappUrl()} target="_blank" rel="noreferrer" className="btn btn-cream" onClick={() => track('whatsapp_click', 'hero')}><MessageCircle size={16} />WhatsApp us<ArrowUpRight size={14} /></a><Link to="/" hash="visit" className="btn btn-light-outline">Visit the showroom<ArrowUpRight size={14} /></Link></div>
      </div>
      <div className="page-width absolute inset-x-0 bottom-7 flex items-end justify-between gap-4"><div className="flex items-center gap-5"><span className="font-serif text-xl">0{slide + 1}<span className="mx-2 text-xs text-cream/50">/ 03</span></span><div className="flex gap-2">{slides.map((s, i) => <button key={s.image} aria-label={`Show jewellery slide ${i + 1}`} aria-current={i === slide ? 'true' : undefined} onClick={() => { setPaused(true); setSlide(i) }} className="grid size-9 place-items-center bg-transparent text-cream"><span className={`block h-0.5 w-6 ${i === slide ? 'bg-cream' : 'bg-cream/35'}`} /></button>)}</div><button className="hero-control" aria-label={paused || reduced ? 'Play slideshow' : 'Pause slideshow'} onClick={() => { if (!reduced) setPaused(!paused) }} disabled={reduced} title={reduced ? 'Autoplay paused for your reduced-motion preference' : undefined}>{paused || reduced ? <Play size={12} /> : <Pause size={12} />}</button><div className="hidden gap-1 sm:flex"><button className="hero-control" aria-label="Previous slide" onClick={() => move(-1)}><ChevronLeft size={15} /></button><button className="hero-control" aria-label="Next slide" onClick={() => move(1)}><ChevronRight size={15} /></button></div></div><Link to="/" hash="our-story" className="hidden items-center gap-3 text-[10px] tracking-[.2em] uppercase md:flex">A story worth knowing<ArrowDown size={15} /></Link></div>
    </section>
    <div className="trust-strip"><div className="page-width grid grid-cols-2 gap-y-5 py-6 md:grid-cols-4">{[{ icon: BadgeCheck, title: '916 BIS hallmarked', sub: 'With HUID on every gold piece' }, { icon: Users, title: 'Three generations', sub: 'One family, since 1953' }, { icon: ShieldCheck, title: '1 lakh+ customers', sub: 'Trust passed from family to family' }, { icon: MessageCircle, title: 'Made personal', sub: 'Genuine making charges' }].map(({ icon: Icon, title, sub }, i) => <div key={title} className={`flex items-center gap-3 px-2 md:justify-center ${i > 0 ? 'md:border-l md:border-gold/30' : ''}`}><Icon size={25} strokeWidth={1.2} className="hidden shrink-0 text-maroon sm:block" /><div><p className="text-xs font-medium sm:text-sm">{title}</p><p className="text-[10px] text-deep/70 sm:text-xs">{sub}</p></div></div>)}</div></div>
  </>
}
