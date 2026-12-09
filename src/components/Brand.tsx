import { Link } from '@tanstack/react-router'

export function TempleMotif({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 175"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 163h126M20 157h110v-16H20zM28 136h94v-16H28zM35 115h80V99H35zM43 94h64V78H43zM50 73h50V57H50zM58 52h34V36H58zM66 31h18V20H66zM75 4v16M70 12h10M64 163v-24h22v24" />
      {[145, 124, 103, 82, 61, 40].map((y, i) => (
        <path
          key={y}
          d={`M${26 + i * 8} ${y}l7 -7 7 7m${64 - i * 16} 0l7 -7 7 7`}
        />
      ))}
      <path d="M6 169h138M38 157v-9m12 9v-9m50 9v-9m12 9v-9" />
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
