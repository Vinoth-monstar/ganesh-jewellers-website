import { Coins, Gem, Pencil, ShieldCheck } from 'lucide-react'
type IconName =
  | 'pencil'
  | 'bangle'
  | 'shield'
  | 'anklet'
  | 'thali'
  | 'ring'
  | 'temple'
  | 'kids'
  | 'coins'
export function JewelleryIcon({
  name,
  className = '',
}: {
  name: IconName
  className?: string
}) {
  const shared = {
    size: 44,
    strokeWidth: 1.6,
    className: `jewellery-icon ${className}`,
    'aria-hidden': true as const,
  }
  if (name === 'pencil') return <Pencil {...shared} />
  if (name === 'shield') return <ShieldCheck {...shared} />
  if (name === 'coins') return <Coins {...shared} />
  if (name === 'temple') return <Gem {...shared} />
  return (
    <svg
      viewBox="0 0 48 48"
      width={44}
      height={44}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`jewellery-icon ${className}`}
    >
      {name === 'bangle' && (
        <>
          <ellipse cx="24" cy="25" rx="17" ry="15" />
          <ellipse cx="24" cy="25" rx="12" ry="10" />
          <path d="m11 16 4 4m18 15 4 4m-26-5 5-4m16-12 5-4" />
        </>
      )}
      {name === 'anklet' && (
        <>
          <path d="M7 12c0 20 34 20 34 0M10 16l-3-4 3-4m28 0 3 4-3 4" />
          {[12, 20, 28, 36].map((x, i) => (
            <g key={x}>
              <path d={`M${x} ${i === 0 || i === 3 ? 23 : 28}v5`} />
              <circle cx={x} cy={i === 0 || i === 3 ? 31 : 36} r="3" />
            </g>
          ))}
        </>
      )}
      {name === 'thali' && (
        <>
          <path d="M7 7c0 19 8 24 17 24S41 26 41 7M11 7c0 14 6 20 13 20S37 21 37 7" />
          <path d="M20 29h8v8l-4 5-4-5z" />
          <circle cx="24" cy="34" r="1" />
        </>
      )}
      {(name === 'ring' || name === 'kids') && (
        <>
          <circle cx="24" cy="28" r={13} />
          <path d="m17 12 4-6h6l4 6-7 9zM17 12h14M21 6l3 15 3-15" />
          {name === 'kids' && <path d="M5 28h4m30 0h4" />}
        </>
      )}
    </svg>
  )
}
