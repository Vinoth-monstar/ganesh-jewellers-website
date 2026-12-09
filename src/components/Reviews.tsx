import { useState } from 'react'
import { Play, Quote } from 'lucide-react'
import { reviewContent, shop } from '@/content/site'
import type { Review } from '@/content/site'
import { SectionLabel } from './Brand'

function youtubeEmbed(value: string): string | null {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '')
    const id = host === 'youtu.be' ? url.pathname.slice(1) : ['youtube.com', 'youtube-nocookie.com'].includes(host) ? (url.searchParams.get('v') ?? url.pathname.split('/').pop()) : null
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0` : null
  } catch { return null }
}

function ReviewCard({ review }: { review: Review }) {
  const [playing, setPlaying] = useState(false)
  const embed = review.video?.type === 'youtube' ? youtubeEmbed(review.video.url) : null
  return <article className="min-w-0 border border-gold/35 bg-cream p-6 sm:p-8">
    {review.video && <div className="relative mb-6 aspect-video overflow-hidden bg-soft">
      {playing ? review.video.type === 'youtube' ? embed ? <iframe title={`A review from ${review.name}`} src={embed} className="h-full w-full border-0" allow="fullscreen; picture-in-picture" allowFullScreen/> : <p className="p-5 text-sm">This video is unavailable.</p> : <video src={review.video.url} poster={review.video.poster} controls playsInline preload="metadata" className="h-full w-full object-contain"/> : <>
        {review.video.poster && <img src={review.video.poster} width="960" height="540" loading="lazy" alt={`Video review from ${review.name}`} className="h-full w-full object-cover"/>}
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Open video review from ${review.name}`} className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-maroon/80 px-5 text-cream"><span className="grid size-12 place-items-center rounded-full border border-cream/60"><Play size={20}/></span><span className="text-sm">Watch {review.name}'s story</span></button>
      </>}
    </div>}
    {review.quote && <><Quote className="text-maroon" size={24} strokeWidth={1}/><blockquote className="mt-4 font-serif text-2xl leading-relaxed">“{review.quote}”</blockquote></>}
    <div className="mt-6 flex min-w-0 items-center gap-3">
      {review.photo && <img src={review.photo} alt={review.name} width="64" height="64" loading="lazy" className="size-12 shrink-0 rounded-full object-cover"/>}
      <div className="min-w-0 [overflow-wrap:anywhere]"><h3 className="text-sm font-semibold">{review.name}</h3><p className="text-xs text-deep/75">{review.context}</p></div>
    </div>
  </article>
}

export function Reviews() {
  if (!reviewContent.published || reviewContent.reviews.length === 0) return null
  return <section id="reviews" className="section-space bg-soft/50"><div className="page-width"><SectionLabel>Customer reviews</SectionLabel><h2 className="section-title mt-5">What our families say</h2><div className="mt-10 grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">{reviewContent.reviews.map(review => <ReviewCard key={review.id} review={review}/>)}</div>{shop.businessProfile && <a href={shop.businessProfile} target="_blank" rel="noreferrer" className="btn btn-outline mt-8">Read more reviews on Google</a>}</div></section>
}
