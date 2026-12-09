import { Link } from '@tanstack/react-router'

// A temple-jewellery necklace watermark, drawn as line art rather than a photograph.
export function JewelleryMotif({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 300"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 20C28 120 52 210 120 227C188 210 212 120 208 20M44 23C41 116 63 197 120 212C177 197 199 116 196 23M57 28C55 111 73 182 120 196C167 182 185 111 183 28" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const angle = (i / 6) * Math.PI
        const x = 120 - 76 * Math.cos(angle)
        const y = 91 + 118 * Math.sin(angle)
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="6" />
            <circle cx={x} cy={y} r="2" />
          </g>
        )
      })}
      <path d="M120 222c-23 9-39 23-39 39c0 18 18 30 39 34c21-4 39-16 39-34c0-16-16-30-39-39Z" />
      <path d="M120 234c-15 9-26 18-26 28c0 12 12 21 26 25c14-4 26-13 26-25c0-10-11-19-26-28Z" />
      <path d="M106 261c4-10 9-15 14-17c5 2 10 7 14 17c-6 4-10 5-14 5s-8-1-14-5ZM120 266v13M108 274h24M88 267l-9 7m73-7 9 7" />
      <circle cx="120" cy="230" r="3" />
      <path d="M32 20l6-9 6 12m139 5 6-10 7 5M103 291l-3 7m20-3v5m17-9 3 7" />
    </svg>
  )
}
export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${footer ? 'brand-footer' : 'brand-header'}`}
      aria-label="Ganesh Jewellers home"
    >
      <img
        src={`/brand/${footer ? 'footer-ganesh-jewellers-cream.svg' : 'header-ganesh-jewellers-gold.svg'}`}
        alt="Ganesh Jewellers logo"
        width={footer ? 140 : 153}
        height={footer ? 107 : 52}
        className="brand-ganesh"
      />
      <span className="brand-divider" aria-hidden="true" />
      <img
        src={`/brand/${footer ? 'footer-gbv-jewels-cream.svg' : 'header-gbv-icon-gold.svg'}`}
        alt="GBV Jewels logo"
        width={footer ? 90 : 50}
        height={footer ? 89 : 52}
        className="brand-gbv"
      />
    </Link>
  )
}
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="eyebrow">
      <span aria-hidden="true" className="h-px w-8 bg-gold" />
      {children}
    </p>
  )
}
