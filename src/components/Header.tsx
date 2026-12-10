import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Menu, X, Phone } from 'lucide-react'
import { Brand } from './Brand'
import { FloatingWhatsApp } from './FloatingWhatsApp'
import { shop, navLinks } from '@/content/site'
import { track } from '@/lib/tracking'
export function Header({ showOpening }: { showOpening: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="announcement">
        {showOpening ? (
          <>
            <span className="announcement-full">
              Our newly renovated store opens Sunday 13 December
            </span>
            <span className="announcement-short">
              New Store Opening · Sun 13 Dec
            </span>
          </>
        ) : (
          <>Now open · Our newly renovated store on 90 Feet Road.</>
        )}
      </div>
      <header className="site-header">
        <div className="page-width flex min-h-23 items-center justify-between gap-5">
          <Brand />
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-5 xl:flex"
          >
            {navLinks.map(({ label, id }) => (
              <Link key={id} to="/" hash={id} className="nav-link">
                {label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className="grid size-11 place-items-center border border-cream/30 bg-maroon text-cream xl:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-cream/20 px-6 py-5 xl:hidden"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
            }}
          >
            {navLinks.map(({ label, id }) => (
              <Link
                key={id}
                to="/"
                hash={id}
                className="block py-3 text-cream"
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <div className="mobile-contact-bar">
        <a
          href={shop.tel}
          onClick={() => track('call_click', 'bottom-bar')}
          className="flex min-h-15 items-center justify-center gap-2 bg-maroon text-cream"
        >
          <Phone size={18} />
          Call the showroom
        </a>
      </div>
      <FloatingWhatsApp />
    </>
  )
}
