import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Menu, X, MessageCircle, Phone, ArrowUpRight } from 'lucide-react'
import { Brand } from './Brand'
import { shop, navLinks, whatsappUrl } from '@/content/site'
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
          <div className="flex items-center gap-3">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', 'header')}
              className="btn btn-cream header-whatsapp px-5"
            >
              <MessageCircle size={16} />
              WhatsApp us
              <ArrowUpRight size={15} />
            </a>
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
            <a
              href={whatsappUrl()}
              className="btn btn-cream mt-3"
              onClick={() => track('whatsapp_click', 'mobile-menu')}
            >
              WhatsApp us
              <ArrowUpRight size={16} />
            </a>
          </nav>
        )}
      </header>
      <div className="mobile-contact-bar">
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp_click', 'bottom-bar')}
          className="flex min-h-15 items-center justify-center gap-2 bg-cream text-deep"
        >
          <MessageCircle size={19} />
          WhatsApp
        </a>
        <a
          href={shop.tel}
          onClick={() => track('call_click', 'bottom-bar')}
          className="flex min-h-15 items-center justify-center gap-2 bg-maroon text-cream"
        >
          <Phone size={18} />
          Call
        </a>
      </div>
    </>
  )
}
