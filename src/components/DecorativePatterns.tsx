import { useId } from 'react'

export function SareeBorder({ bottom = false }: { bottom?: boolean }) {
  const id = `saree-${useId().replace(/:/g, '')}`
  return (
    <svg
      className={`saree-border ${bottom ? 'is-bottom' : ''}`}
      width="100%"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={id} width="36" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M0 17h36M0 14h5v-3h4V8h4V5h3V2h4v3h3v3h4v3h4v3h5M12 14h12M16 11h4"
            fill="none"
            stroke="currentColor"
            strokeWidth=".8"
          />
          <circle cx="18" cy="1.3" r=".8" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="18" fill={`url(#${id})`} />
    </svg>
  )
}

export function LotusCoins() {
  return (
    <svg
      className="lotus-coins"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 55v27c0 7 49 7 49 0V55M7 64c0 7 49 7 49 0M7 73c0 7 49 7 49 0M7 82c0 7 49 7 49 0" />
      <ellipse cx="31.5" cy="55" rx="24.5" ry="7" />
      <path d="M13 55c8 4 29 4 37 0" />
      <circle cx="68" cy="33" r="24" />
      <circle cx="68" cy="33" r="20" strokeDasharray="1 3" />
      <path d="M68 40c-9-4-9-13 0-21 9 8 9 17 0 21Zm0 0c-10 1-17-5-17-14 9 0 16 5 17 14Zm0 0c10 1 17-5 17-14-9 0-16 5-17 14ZM55 45h26M60 49h16" />
    </svg>
  )
}

export function FamilyArch() {
  return (
    <svg
      className="family-arch"
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M1 599V24Q1 1 500 1Q999 1 999 24V599Z"
        stroke="currentColor"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function Kolam() {
  return (
    <svg
      className="family-kolam"
      viewBox="0 0 180 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      focusable="false"
    >
      {[42, 66, 90, 114, 138].flatMap((x) =>
        [42, 66, 90, 114, 138].map((y) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="1.7"
            fill="currentColor"
            stroke="none"
          />
        )),
      )}
      <path d="M90 18c-22 0-24 28 0 48s48 22 48 0-28-24-48 0-22 48 0 48 24-28 0-48-48-22-48 0 28 24 48 0 22-48 0-48Zm0 144c22 0 24-28 0-48s-48-22-48 0 28 24 48 0 22-48 0-48-24 28 0 48 48 22 48 0-28-24-48 0-22 48 0 48Z" />
      <path d="M18 90c0 22 28 24 48 0s22-48 0-48-24 28 0 48 48 22 48 0-28-24-48 0-48 22-48 0Zm144 0c0-22-28-24-48 0s-22 48 0 48 24-28 0-48-48-22-48 0 28 24 48 0 48-22 48 0Z" />
      <path d="M90 6 174 90 90 174 6 90Z" strokeDasharray="1 5" />
    </svg>
  )
}
