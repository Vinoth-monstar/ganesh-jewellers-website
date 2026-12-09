import { useState } from 'react'
import { Link } from '@tanstack/react-router'

// Temporary hotlink supplied by the owner (Instagram CDN signatures expire).
// Replace with a permanent local asset (e.g. public/logo.jpg) once the owner
// uploads the logo via Manage → Files; the brand wordmark remains the fallback.
const LOGO_URL =
  'https://scontent-sin11-1.cdninstagram.com/v/t51.82787-19/901879766_18135452284776688_6369011561693942321_n.jpg?_nc_cat=105&_nc_map=urlgen_bucketless&ig_cache_key=GNaXwTXwcEYHGW5AADGSH1lFRmNYbmNDAQAB0j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=AOlUYUQtveoQ7kNvwHPQthi&_nc_oc=AdrWBvWLOvda7R2-uWtzjbg_x7Cj_pYshXTQNiIY3DdliFqq5MzW7pvevn5m9_wddBU&_nc_zt=24&_nc_ht=scontent-sin11-1.cdninstagram.com&_nc_gid=rb8SFmtC0kHPUd4hOcyc_Q&_nc_ss=7b7a8&_nc_ct=RQosPBUCFQIAAAA&oh=00_AQWCSNTJ83TzPZEGmHRMcLhrOcY8nkW91Rvg2zN1O97tkw&oe=6B10DC50'
export function TempleMotif({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 150 175" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" className={className}><path d="M12 163h126M20 157h110v-16H20zM28 136h94v-16H28zM35 115h80V99H35zM43 94h64V78H43zM50 73h50V57H50zM58 52h34V36H58zM66 31h18V20H66zM75 4v16M70 12h10M64 163v-24h22v24"/>{[145,124,103,82,61,40].map((y, i) => <path key={y} d={`M${26+i*8} ${y}l7 -7 7 7m${64-i*16} 0l7 -7 7 7`}/>)}<path d="M6 169h138M38 157v-9m12 9v-9m50 9v-9m12 9v-9"/></svg>
}
export function Brand({ footer = false }: { footer?: boolean }) {
  const [logoOk, setLogoOk] = useState(true)
  return <Link to="/" className={`brand flex items-center gap-3 ${footer ? 'text-cream' : 'text-cream'}`} aria-label="Ganesh Jewellers home">{logoOk && <img src={LOGO_URL} alt="Ganesh Jewellers showroom logo" width={44} height={44} referrerPolicy="no-referrer" onError={() => setLogoOk(false)} className="size-11 rounded-full border border-gold/65 object-cover" />}<span className="brand-wordmark"><span className="block font-serif text-[25px] leading-none tracking-[.055em] sm:text-[29px]">GANESH<span className="align-top font-sans text-[8px]">™</span></span><span className="mt-1 block text-[9px] tracking-[.39em]">JEWELLERS <span className="tracking-[.08em]">· SINCE 1953</span></span></span><span className="hidden h-8 w-px bg-gold/45 sm:block"/><span className="gbv-stamp relative grid size-11 place-items-center rounded-full border border-gold/65 font-serif text-[19px] leading-none">GBV<span className="absolute right-0 top-0 text-[8px]">™</span><span className="absolute bottom-1.5 text-[5px] tracking-[.2em]">DHARAVI</span></span></Link>
}
export function SectionLabel({ children }: { children: React.ReactNode }) { return <p className="eyebrow"><span aria-hidden="true" className="h-px w-8 bg-gold"/>{children}</p> }
